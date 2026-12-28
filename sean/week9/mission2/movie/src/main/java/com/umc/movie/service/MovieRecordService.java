// src/main/java/com/umc/movie/service/MovieRecordService.java
package com.umc.movie.service;

import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.dto.FavoriteResponse;
import com.umc.movie.dto.MovieRecordResponse;
import com.umc.movie.dto.RatingResponse;
import com.umc.movie.entity.Favorite;
import com.umc.movie.entity.Member;
import com.umc.movie.entity.Rating;
import com.umc.movie.exception.ApiException;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MovieRecordService {

    private final MemberRepository memberRepository;
    private final RatingRepository ratingRepository;
    private final FavoriteRepository favoriteRepository;

    /**
     * 트랜잭션 안의 DB 왕복을 5회에서 2회로 줄인 버전입니다.
     *
     * 이전: 회원 조회 → 평점 중복 확인 → 즐겨찾기 중복 확인 → 평점 저장 → 즐겨찾기 저장
     * 지금: 평점 저장 → 즐겨찾기 저장
     *
     * 없앤 세 쿼리는 DB 제약 조건이 이미 하고 있던 일입니다.
     *  - 회원 조회       : member_id 외래 키가 검증합니다. 없는 회원이면 INSERT 가 거절됩니다.
     *  - 평점 중복 확인   : rating 의 (member_id, movie_id) 유니크 제약
     *  - 즐겨찾기 중복 확인: favorite 의 (member_id, movie_id) 유니크 제약
     *
     * 응답 DTO 가 member 의 필드를 쓰지 않으므로, 프록시는 끝까지 초기화되지 않습니다.
     */
    @Transactional
    public MovieRecordResponse create(Long memberId, CreateMovieRecordRequest request) {
        // SELECT 없이 FK 값만 들고 있는 프록시입니다.
        Member memberRef = memberRepository.getReferenceById(memberId);

        Rating savedRating;
        try {
            // saveAndFlush 로 INSERT 를 지금 보냅니다.
            // save 만 쓰면 커밋 시점에 터져서, 어느 제약이 깨졌는지 구분할 수 없습니다.
            savedRating = ratingRepository.saveAndFlush(
                    Rating.builder()
                            .member(memberRef)
                            .movieId(request.movieId())
                            .score(request.score())
                            .comment(request.comment())
                            .build());
        } catch (DataIntegrityViolationException e) {
            throw toApiException(e, "RATING409_1", "이미 이 영화에 평점을 남기셨습니다.");
        }

        FavoriteResponse favoriteResponse = null;
        if (request.addToFavorites()) {
            try {
                Favorite savedFavorite = favoriteRepository.saveAndFlush(
                        Favorite.builder()
                                .member(memberRef)
                                .movieId(request.movieId())
                                .build());
                favoriteResponse = FavoriteResponse.from(savedFavorite);
            } catch (DataIntegrityViolationException e) {
                throw toApiException(e, "FAVORITE409_1", "이미 이 영화를 즐겨찾기하셨습니다.");
            }
        }

        return new MovieRecordResponse(
                RatingResponse.from(savedRating),
                favoriteResponse
        );
    }

    /**
     * 제약 위반을 기존과 같은 응답 코드로 되돌립니다.
     * 외래 키 위반이면 없는 회원(MEMBER404_1), 그 밖에는 중복(409)입니다.
     */
    private ApiException toApiException(DataIntegrityViolationException e,
                                        String duplicateCode, String duplicateMessage) {
        String cause = e.getMostSpecificCause().getMessage();
        if (cause != null && cause.toLowerCase().contains("foreign key")) {
            return new ApiException(HttpStatus.NOT_FOUND, "MEMBER404_1",
                    "해당 회원을 찾을 수 없습니다.");
        }
        return new ApiException(HttpStatus.CONFLICT, duplicateCode, duplicateMessage);
    }
}
