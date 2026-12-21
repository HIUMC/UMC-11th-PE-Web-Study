// src/test/java/com/umc/movie/controller/CorsTest.java
package com.umc.movie.controller;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 배포한 프론트(Vercel)에서 오는 브라우저 요청이 CORS에 막히지 않는지 확인합니다.
 * 허용 목록은 app.cors.allowed-origins(테스트용 application.yaml)에서 읽습니다.
 */
@SpringBootTest
@AutoConfigureMockMvc
class CorsTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("허용 목록에 있는 Origin의 사전 요청(preflight)은 토큰 없이도 통과한다")
    void allowedOriginPreflight() throws Exception {
        mockMvc.perform(options("/members/me")
                        .header(HttpHeaders.ORIGIN, "https://umcine-test.vercel.app")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "DELETE")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://umcine-test.vercel.app"));
    }

    @Test
    @DisplayName("허용 목록에 없는 Origin의 사전 요청은 403으로 거절된다")
    void unknownOriginPreflight() throws Exception {
        mockMvc.perform(options("/members/me")
                        .header(HttpHeaders.ORIGIN, "https://evil.example.com")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "GET"))
                .andExpect(status().isForbidden());
    }
}
