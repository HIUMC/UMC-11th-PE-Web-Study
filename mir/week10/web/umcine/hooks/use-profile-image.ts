import { useCallback, useSyncExternalStore } from "react";
import {
  readProfileImage,
  subscribeProfileImage,
} from "../utils/profile-image-storage";

/**
 * 회원별로 저장한 프로필 이미지(data URL)를 읽습니다.
 * 서버 렌더링 중에는 localStorage가 없으므로 null을 돌려줍니다.
 */
export function useProfileImage(memberId: number | undefined) {
  const getSnapshot = useCallback(
    () => (memberId === undefined ? null : readProfileImage(memberId)),
    [memberId],
  );

  return useSyncExternalStore(subscribeProfileImage, getSnapshot, () => null);
}
