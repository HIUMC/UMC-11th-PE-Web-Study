// ?page= 값이 1 이상의 정수가 아니면 1페이지로 봅니다.
export function parsePageParam(value: string | null) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}
