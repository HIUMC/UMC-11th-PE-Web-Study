package com.umc.movie.config;

import com.umc.movie.auth.LoginMemberArgumentResolver;
import com.umc.movie.interceptor.AuthInterceptor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.*;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    private final AuthInterceptor authInterceptor;
    private final LoginMemberArgumentResolver loginMemberResolver;
    private final String[] allowedOrigins;
    private final boolean corsEnabled;

    public WebConfig(AuthInterceptor authInterceptor, LoginMemberArgumentResolver loginMemberResolver,
                     @Value("${app.cors.allowed-origins:http://localhost:5173,http://127.0.0.1:5173}") String[] allowedOrigins,
                     @Value("${app.cors.frontend-origin:}") String frontendOrigin,
                     @Value("${app.cors.enabled:true}") boolean corsEnabled) {
        this.authInterceptor = authInterceptor;
        this.loginMemberResolver = loginMemberResolver;
        Set<String> origins = new LinkedHashSet<>();
        for (String origin : allowedOrigins) {
            if (origin != null && !origin.isBlank()) {
                origins.add(origin.trim());
            }
        }
        if (frontendOrigin != null && !frontendOrigin.isBlank()) {
            for (String origin : frontendOrigin.split(",")) {
                if (!origin.isBlank()) {
                    origins.add(origin.trim());
                }
            }
        }
        this.allowedOrigins = origins.toArray(String[]::new);
        this.corsEnabled = corsEnabled;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        if (corsEnabled) {
            registry.addMapping("/**").allowedOrigins(allowedOrigins)
                    .allowedMethods("GET", "POST", "PATCH", "DELETE", "OPTIONS").allowedHeaders("*");
        }
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor).addPathPatterns("/**")
                .excludePathPatterns("/error", "/swagger-ui.html", "/swagger-ui/**",
                        "/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml");
    }

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(loginMemberResolver);
    }
}
