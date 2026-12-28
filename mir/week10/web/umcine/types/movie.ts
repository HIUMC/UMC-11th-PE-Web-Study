// 영화 카드 목록(홈, 검색)에서 쓰는 화면용 모델입니다.
export interface Movie {
  id: number;
  title: string;
  releaseDate: string;
  posterUrl: string | null;
}
