# UMC 10주차 백엔드

9주차 영화 평점 서비스(Spring Boot 3.5.0 / Java 21)에 개발·운영 프로필 분리, `FRONTEND_ORIGIN` CORS 환경변수 처리, RDS MySQL(`movie_db`) 스키마 정합성 정리를 적용해 EC2 + RDS 배포를 검증했다.

## 이번 주 변경 사항

- `src/main/resources/application.yaml` 공통 설정 유지 및 기본 프로필 `local` 지정
- `src/main/resources/application-local.yaml` / `src/main/resources/application-prod.yaml` 분리 (`ddl-auto: validate`, 운영 `server.address: 0.0.0.0`, 환경변수 기반 `DB_HOST`·`DB_USER`·`DB_PASSWORD`·`JWT_SECRET`·`FRONTEND_ORIGIN`)
- `WebConfig.java`에서 `FRONTEND_ORIGIN`(기본값 `http://localhost:5173`)을 읽어 기존 CORS 허용 Origin과 중복 없이 등록
- `sql/01_schema.sql`의 대상 DB를 `movie_db`로 정리 (`CREATE TABLE IF NOT EXISTS`)
- `.gitignore`에 `*.pem`, `.env.production` 추가 및 `.env.example` 갱신

## 빌드 및 테스트

```powershell
.\gradlew.bat clean build --console=plain
```

- 전체 단위·통합·Swagger·CORS·트랜잭션 테스트 70건 통과
- 실행 JAR 생성 위치: `build/libs/umc-movie-week10-0.0.1-SNAPSHOT.jar`

## 운영 실행 예시 (EC2 + RDS)

```bash
export SPRING_PROFILES_ACTIVE=prod
export DB_HOST=<RDS_ENDPOINT>
export DB_NAME=movie_db
export DB_USER=movie_app
read -s -p 'DB password: ' DB_PASSWORD; echo
export DB_PASSWORD
read -s -p 'JWT secret: ' JWT_SECRET; echo
export JWT_SECRET
export FRONTEND_ORIGIN=http://localhost:5173
nohup java -jar ~/movie-app.jar > ~/movie-app.log 2>&1 < /dev/null &
```
