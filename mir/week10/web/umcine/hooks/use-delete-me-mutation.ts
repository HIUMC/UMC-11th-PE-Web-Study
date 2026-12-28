import { useMutation } from "@tanstack/react-query";
import { deleteMe } from "../api/members/delete-me";
import { removeProfileImage } from "../utils/profile-image-storage";
import { useLogout } from "./use-logout";

export function useDeleteMeMutation(memberId: number | undefined) {
  const logout = useLogout();

  return useMutation({
    mutationFn: deleteMe,
    onSuccess: () => {
      if (memberId !== undefined) {
        removeProfileImage(memberId);
      }
      logout();
      alert("회원 탈퇴가 완료되었어요. 그동안 이용해 주셔서 감사합니다.");
    },
    onError: () => {
      alert("회원 탈퇴에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
