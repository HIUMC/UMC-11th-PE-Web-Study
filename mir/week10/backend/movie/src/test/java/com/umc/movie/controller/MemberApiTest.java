// src/test/java/com/umc/movie/controller/MemberApiTest.java
package com.umc.movie.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.dto.SignUpRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.entity.Rating;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class MemberApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private RatingRepository ratingRepository;

    @Autowired
    private FavoriteRepository favoriteRepository;

    @Autowired
    private JwtUtil jwtUtil;

    private Member member;
    private String authorizationHeader;

    @BeforeEach
    void setUp() {
        member = memberRepository.save(Member.builder()
                .email("challenger@umc.com")
                .password("$2a$10$abcdefghijklmnopqrstuv")
                .nickname("영화조아")
                .build());

        authorizationHeader = "Bearer " + jwtUtil.createAccessToken(member.getMemberId(), member.getEmail());
    }

    @Test
    @DisplayName("회원가입에 성공하면 201과 회원 정보를 응답한다")
    void signUp() throws Exception {
        mockMvc.perform(post("/members")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new SignUpRequest("new@umc.com", "Umc1234!", "새회원"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.email").value("new@umc.com"))
                .andExpect(jsonPath("$.result.nickname").value("새회원"));
    }

    @Test
    @DisplayName("이미 가입된 이메일로 회원가입하면 409와 MEMBER409_2를 응답한다")
    void signUpWithDuplicatedEmail() throws Exception {
        mockMvc.perform(post("/members")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new SignUpRequest("challenger@umc.com", "Umc1234!", "다른닉네임"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.isSuccess").value(false))
                .andExpect(jsonPath("$.code").value("MEMBER409_2"));
    }

    @Test
    @DisplayName("요청 값 검증에 실패하면 400과 공통 응답 형식으로 첫 번째 오류 메시지를 응답한다")
    void signUpWithInvalidEmail() throws Exception {
        mockMvc.perform(post("/members")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new SignUpRequest("not-an-email", "Umc1234!", "새회원"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.isSuccess").value(false))
                .andExpect(jsonPath("$.code").value("COMMON400"))
                .andExpect(jsonPath("$.message").value("올바른 이메일 형식이 아닙니다."));
    }

    @Test
    @DisplayName("닉네임 중복 확인은 공통 응답 형식으로 사용 가능 여부를 응답한다")
    void checkNickname() throws Exception {
        mockMvc.perform(get("/members/nickname/{nickname}", "영화조아"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isSuccess").value(true))
                .andExpect(jsonPath("$.result.available").value(false));

        mockMvc.perform(get("/members/nickname/{nickname}", "처음보는닉네임"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.available").value(true));
    }

    @Test
    @DisplayName("내 정보 조회 응답에 memberId가 포함된다")
    void getMyInfo() throws Exception {
        mockMvc.perform(get("/members/me")
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.memberId").value(member.getMemberId()))
                .andExpect(jsonPath("$.result.email").value("challenger@umc.com"))
                .andExpect(jsonPath("$.result.nickname").value("영화조아"));
    }

    @Test
    @DisplayName("회원 탈퇴하면 회원과 그 회원의 평점, 즐겨찾기가 모두 삭제된다")
    void withdraw() throws Exception {
        // given: 평점과 즐겨찾기를 하나씩 남긴 회원
        ratingRepository.save(Rating.builder().member(member).movieId(550L).score(5).comment("인생 영화").build());
        favoriteRepository.save(Favorite.builder().member(member).movieId(550L).build());

        // when
        mockMvc.perform(delete("/members/me")
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isSuccess").value(true));

        // then
        assertThat(memberRepository.existsById(member.getMemberId())).isFalse();
        assertThat(ratingRepository.findByMember_MemberIdOrderByRatingIdDesc(member.getMemberId())).isEmpty();
        assertThat(favoriteRepository.findByMember_MemberIdOrderByFavoriteIdDesc(member.getMemberId())).isEmpty();
    }

    @Test
    @DisplayName("토큰 없이 회원 탈퇴를 요청하면 401과 AUTH401_2를 응답한다")
    void withdrawWithoutToken() throws Exception {
        mockMvc.perform(delete("/members/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTH401_2"));

        assertThat(memberRepository.existsById(member.getMemberId())).isTrue();
    }
}
