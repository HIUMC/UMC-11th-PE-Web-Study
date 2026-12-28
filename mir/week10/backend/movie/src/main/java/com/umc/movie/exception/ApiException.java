// src/main/java/com/umc/movie/exception/ApiException.java
package com.umc.movie.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class ApiException extends RuntimeException {

    private final ErrorCode errorCode;

    public ApiException(ErrorCode errorCode) {
        super(errorCode.getMessage()); // message는 부모인 RuntimeException이 들고 있어줍니다
        this.errorCode = errorCode;
    }

    // 응답으로 내보낼 HTTP 상태 코드
    public HttpStatus getStatus() {
        return errorCode.getStatus();
    }

    // 응답 바디의 code 필드에 실릴 문자열
    public String getCode() {
        return errorCode.getCode();
    }
}
