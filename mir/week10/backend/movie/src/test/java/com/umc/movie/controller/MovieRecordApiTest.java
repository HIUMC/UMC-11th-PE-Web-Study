// src/test/java/com/umc/movie/controller/MovieRecordApiTest.java
package com.umc.movie.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * 9주차 선택 미션: /movie-records 롤백 테스트입니다.
 *
 * 클래스에 @Transactional을 붙이면 테스트 전체가 하나의 트랜잭션으로 묶여서
 * 서비스 안에서 롤백이 일어났는지 DB 기준으로 확인할 수 없습니다.
 * 그래서 여기서는 @Transactional을 쓰지 않고, 테스트가 끝날 때마다 데이터를 직접 지웁니다.
 */
@SpringBootTest
@AutoConfigureMockMvc
class MovieRecordApiTest {

    private static final long MOVIE_ID = 550L;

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
                .email("record@umc.com")
                .password("$2a$10$abcdefghijklmnopqrstuv")
                .nickname("기록왕")
                .build());

        authorizationHeader = "Bearer " + jwtUtil.createAccessToken(member.getMemberId(), member.getEmail());
    }

    @AfterEach
    void tearDown() {
        // 평점과 즐겨찾기가 회원을 참조하므로 자식부터 지웁니다
        favoriteRepository.deleteAll();
        ratingRepository.deleteAll();
        memberRepository.deleteAll();
    }

    @Test
    @DisplayName("평점과 즐겨찾기를 함께 저장하면 201과 두 기록을 모두 응답한다")
    void createMovieRecord() throws Exception {
        mockMvc.perform(post("/movie-records")
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CreateMovieRecordRequest(MOVIE_ID, 5, "평점과 즐겨찾기 동시 등록!", true))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.rating.movieId").value(MOVIE_ID))
                .andExpect(jsonPath("$.result.favorite.movieId").value(MOVIE_ID));

        assertThat(ratingRepository.count()).isEqualTo(1);
        assertThat(favoriteRepository.count()).isEqualTo(1);
    }

    @Test
    @DisplayName("즐겨찾기 추가가 실패하면 먼저 저장한 평점도 롤백된다")
    void rollbackRatingWhenFavoriteFails() throws Exception {
        // given: 이미 이 영화를 즐겨찾기해 둔 상태라 즐겨찾기 단계에서 409가 납니다
        favoriteRepository.save(Favorite.builder().member(member).movieId(MOVIE_ID).build());
        long ratingCountBefore = ratingRepository.count();

        // when: 평점 저장 → 즐겨찾기 저장 순서로 실행되다가 즐겨찾기에서 실패하면
        mockMvc.perform(post("/movie-records")
                        .header(HttpHeaders.AUTHORIZATION, authorizationHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                new CreateMovieRecordRequest(MOVIE_ID, 5, "롤백될 평점", true))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.isSuccess").value(false))
                .andExpect(jsonPath("$.code").value("FAVORITE409_1"));

        // then: 같은 트랜잭션에서 INSERT됐던 평점도 남아 있지 않습니다
        assertThat(ratingRepository.count()).isEqualTo(ratingCountBefore);
        assertThat(ratingRepository.existsByMember_MemberIdAndMovieId(member.getMemberId(), MOVIE_ID)).isFalse();
    }
}
