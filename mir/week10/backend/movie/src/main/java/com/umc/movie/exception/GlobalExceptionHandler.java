// src/main/java/com/umc/movie/exception/GlobalExceptionHandler.java
package com.umc.movie.exception;

import com.umc.movie.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.TypeMismatchException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.lang.Nullable;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * 모든 실패 응답을 { isSuccess, code, message, result } 형식으로 맞춥니다.
 * ResponseEntityExceptionHandler를 상속해 잘못된 JSON, 없는 경로, 지원하지 않는 메서드 같은
 * 스프링 MVC 기본 예외도 같은 형식으로 내려가게 합니다.
 */
@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    // 우리가 직접 던진 예외입니다. ErrorCode에 묶어둔 상태 코드와 코드 문자열을 그대로 씁니다.
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ApiResponse<Void>> handleApiException(ApiException exception) {
        return ResponseEntity.status(exception.getStatus())
                .body(ApiResponse.failure(exception.getCode(), exception.getMessage()));
    }

    // 미리 검사하지 못한 UNIQUE 제약 위반(동시에 같은 요청이 들어온 경우 등)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResponse<Void>> handleDataIntegrity(DataIntegrityViolationException exception) {
        return toResponse(ErrorCode.DUPLICATE_DATA);
    }

    // 위에서 처리하지 못한 예외는 내부 정보를 숨기고 500으로 응답합니다.
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleUnexpected(Exception exception) {
        log.error("처리하지 못한 예외가 발생했습니다.", exception);
        return toResponse(ErrorCode.INTERNAL_SERVER_ERROR);
    }

    // @Valid 검증 실패: 첫 번째 필드의 메시지를 그대로 보여줍니다.
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException exception,
            HttpHeaders headers,
            HttpStatusCode status,
            WebRequest request
    ) {
        String message = exception.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(fieldError -> fieldError.getDefaultMessage())
                .orElse("요청 값이 올바르지 않습니다.");

        return ResponseEntity.status(status)
                .body(ApiResponse.failure("COMMON" + status.value(), message));
    }

    // 그 밖의 스프링 MVC 기본 예외를 공통 응답 형식으로 바꿉니다.
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception exception,
            @Nullable Object body,
            HttpHeaders headers,
            HttpStatusCode statusCode,
            WebRequest request
    ) {
        return ResponseEntity.status(statusCode)
                .headers(headers)
                .body(ApiResponse.failure("COMMON" + statusCode.value(), messageOf(exception, statusCode)));
    }

    private ResponseEntity<ApiResponse<Void>> toResponse(ErrorCode errorCode) {
        return ResponseEntity.status(errorCode.getStatus())
                .body(ApiResponse.failure(errorCode.getCode(), errorCode.getMessage()));
    }

    private String messageOf(Exception exception, HttpStatusCode statusCode) {
        if (exception instanceof ResponseStatusException responseStatusException
                && responseStatusException.getReason() != null) {
            return responseStatusException.getReason();
        }
        if (exception instanceof HttpMessageNotReadableException) {
            return "요청 본문(JSON)을 읽을 수 없습니다.";
        }
        if (exception instanceof TypeMismatchException) {
            return "요청 값의 형식이 올바르지 않습니다.";
        }

        return switch (statusCode.value()) {
            case 400 -> "잘못된 요청입니다.";
            case 404 -> "요청한 경로를 찾을 수 없습니다.";
            case 405 -> "지원하지 않는 HTTP 메서드입니다.";
            case 415 -> "지원하지 않는 Content-Type입니다.";
            default -> "요청을 처리할 수 없습니다.";
        };
    }
}
