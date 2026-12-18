// src/main/java/com/umc/movie/config/WebConfig.java (5주차에 만든 파일에 이어서 작성합니다)
package com.umc.movie.config;

import com.umc.movie.interceptor.AuthInterceptor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
@RequiredArgsConstructor
public class WebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;

    // 프로필별 yaml 의 cors.allowed-origins 를 읽습니다.
    // 쉼표로 구분된 문자열이 배열로 변환됩니다.
    @Value("${cors.allowed-origins}")
    private String[] allowedOrigins;

    // 허용 Origin 을 코드에 박지 않고 환경별 설정에서 읽습니다.
    // 프론트를 배포하면 운영 값만 바꾸면 되고 재빌드가 필요 없습니다.
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/auth/**",
                        "/members",
                        "/members/nickname/**",
                        "/members/email/**",
                        "/members/*/ratings",
                        "/error",
                        "/health",               // 인프라 1주차 ALB 헬스체크
                        "/actuator/**",
                        "/swagger-ui.html",
                        "/swagger-ui/**",
                        "/v3/api-docs/**"
                );
    }
}