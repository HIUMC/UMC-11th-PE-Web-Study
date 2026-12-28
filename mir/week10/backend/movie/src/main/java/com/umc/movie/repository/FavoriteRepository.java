// src/main/java/com/umc/movie/repository/FavoriteRepository.java
package com.umc.movie.repository;

import com.umc.movie.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    List<Favorite> findByMember_MemberIdOrderByFavoriteIdDesc(Long memberId);

    Optional<Favorite> findByMember_MemberIdAndMovieId(Long memberId, Long movieId);

    boolean existsByMember_MemberIdAndMovieId(Long memberId, Long movieId);

    // 회원 탈퇴 때 사용합니다. 한 건씩 조회해서 지우지 않고 DELETE 한 번으로 처리합니다.
    // 벌크 DELETE는 영속성 컨텍스트를 거치지 않으므로, 실행 전에 flush하고 실행 후에 비워서 오래된 엔티티가 남지 않게 합니다.
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("delete from Favorite f where f.member.memberId = :memberId")
    int deleteAllByMemberId(@Param("memberId") Long memberId);
}
