// src/main/java/com/umc/movie/service/MovieRecordService.java
package com.umc.movie.service;

import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.dto.CreateMovieRecordRequest;
import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.FavoriteResponse;
import com.umc.movie.dto.MovieRecordResponse;
import com.umc.movie.dto.RatingResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MovieRecordService {

    private final RatingService ratingService;
    private final FavoriteService favoriteService;

    /**
     * 평점 등록과 즐겨찾기 추가를 한 트랜잭션으로 묶습니다.
     * 두 서비스의 @Transactional은 기본 전파 옵션(REQUIRED)이라 이 메서드의 트랜잭션에 참여합니다.
     * 그래서 평점을 먼저 저장한 뒤 즐겨찾기에서 예외(예: FAVORITE409_1)가 나면
     * 이미 INSERT된 평점까지 함께 롤백됩니다.
     */
    @Transactional
    public MovieRecordResponse create(Long memberId, CreateMovieRecordRequest request) {
        RatingResponse ratingResponse = ratingService.create(
                memberId,
                new CreateRatingRequest(request.movieId(), request.score(), request.comment())
        );

        FavoriteResponse favoriteResponse = null;
        if (Boolean.TRUE.equals(request.addToFavorites())) {
            favoriteResponse = favoriteService.create(memberId, new CreateFavoriteRequest(request.movieId()));
        }

        return new MovieRecordResponse(ratingResponse, favoriteResponse);
    }
}
