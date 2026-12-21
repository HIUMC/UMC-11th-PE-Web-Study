-- 영화 평점 서비스 스키마 (MySQL 8)
-- RDS처럼 빈 DB에서 처음 한 번 실행합니다.
-- application.yaml이 ddl-auto: validate라서 테이블이 엔티티와 정확히 같아야 서버가 뜹니다.
-- 이 파일은 엔티티(Member, Rating, Favorite)에서 Hibernate가 만든 DDL을 옮긴 것입니다.

CREATE DATABASE IF NOT EXISTS UMCine DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE UMCine; -- application.yaml의 DB 이름과 같아야 합니다 (RDS는 대소문자를 구분)

CREATE TABLE member (
    member_id  BIGINT       NOT NULL AUTO_INCREMENT,
    email      VARCHAR(254) NOT NULL,
    password   VARCHAR(60)  NOT NULL,
    nickname   VARCHAR(50)  NOT NULL,
    created_at DATETIME(6)  NOT NULL,
    updated_at DATETIME(6)  NOT NULL,
    PRIMARY KEY (member_id),
    CONSTRAINT uk_member_email UNIQUE (email),
    CONSTRAINT uk_member_nickname UNIQUE (nickname)
) ENGINE = InnoDB;

CREATE TABLE rating (
    rating_id  BIGINT      NOT NULL AUTO_INCREMENT,
    member_id  BIGINT      NOT NULL,
    movie_id   BIGINT      NOT NULL, -- TMDB 영화 ID (외래 키 아님)
    score      TINYINT     NOT NULL,
    comment    TEXT,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (rating_id),
    CONSTRAINT uk_rating_member_movie UNIQUE (member_id, movie_id),
    CONSTRAINT fk_rating_member FOREIGN KEY (member_id) REFERENCES member (member_id)
) ENGINE = InnoDB;

CREATE TABLE favorite (
    favorite_id BIGINT      NOT NULL AUTO_INCREMENT,
    member_id   BIGINT      NOT NULL,
    movie_id    BIGINT      NOT NULL, -- TMDB 영화 ID (외래 키 아님)
    created_at  DATETIME(6) NOT NULL,
    updated_at  DATETIME(6) NOT NULL,
    PRIMARY KEY (favorite_id),
    CONSTRAINT uk_favorite_member_movie UNIQUE (member_id, movie_id),
    CONSTRAINT fk_favorite_member FOREIGN KEY (member_id) REFERENCES member (member_id)
) ENGINE = InnoDB;
