"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { checkNicknameDuplicate } from "../../api/members/check-nickname-duplicate";
import { meQueryOptions, type MemberInfo } from "../../api/members/me";
import { ProfileAvatar } from "../../components/profile-avatar";
import { StatusMessage } from "../../components/status-message";
import { useDeleteMeMutation } from "../../hooks/use-delete-me-mutation";
import { useProfileImage } from "../../hooks/use-profile-image";
import { useUpdateMeMutation } from "../../hooks/use-update-me-mutation";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";
import {
  saveProfileImage,
  toProfileImageDataUrl,
} from "../../utils/profile-image-storage";

export function MyEditPage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useQuery(meQueryOptions(Boolean(accessToken)));

  if (meQuery.isPending) {
    return (
      <main className="flex min-h-[calc(100vh-91px)] flex-col bg-[#f6f7f9]">
        <StatusMessage>내 정보를 불러오는 중이에요.</StatusMessage>
      </main>
    );
  }

  if (meQuery.isError) {
    return (
      <main className="flex min-h-[calc(100vh-91px)] flex-col bg-[#f6f7f9]">
        <StatusMessage tone="error">내 정보를 불러오지 못했어요.</StatusMessage>
      </main>
    );
  }

  // 내 정보를 받아온 뒤에 폼을 그려야 현재 닉네임으로 입력창을 채울 수 있습니다.
  return <MyEditForm me={meQuery.data} />;
}

function MyEditForm({ me }: { me: MemberInfo }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateMeMutation = useUpdateMeMutation();
  const deleteMeMutation = useDeleteMeMutation(me.memberId);

  const [nickname, setNickname] = useState(me.nickname);
  const [availableNickname, setAvailableNickname] = useState<string | null>(
    null,
  );
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);

  const storedAvatarUrl = useProfileImage(me.memberId);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const previewUrl = selectedImageUrl ?? storedAvatarUrl;

  const trimmedNickname = nickname.trim();
  const isNicknameValid =
    trimmedNickname.length >= 2 && trimmedNickname.length <= 12;
  const showNicknameError = nickname.length > 0 && !isNicknameValid;

  const isNicknameChanged = trimmedNickname !== me.nickname;
  const isNicknameConfirmed =
    !isNicknameChanged || trimmedNickname === availableNickname;
  const isImageChanged = selectedImageUrl !== null;

  const isSaving = updateMeMutation.isPending;
  const canSubmit =
    isNicknameValid &&
    isNicknameConfirmed &&
    (isNicknameChanged || isImageChanged) &&
    !isProcessingImage &&
    !isSaving;

  const handleSelectProfileImage = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    // 같은 파일을 다시 골라도 onChange가 실행되도록 비워 둡니다.
    event.target.value = "";
    if (!file) return;

    setIsProcessingImage(true);
    try {
      setSelectedImageUrl(await toProfileImageDataUrl(file));
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "이미지를 불러오지 못했어요.",
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleCheckDuplicate = async () => {
    if (!isNicknameValid || isCheckingNickname) return;

    if (!isNicknameChanged) {
      alert("현재 사용 중인 닉네임이에요.");
      return;
    }

    setIsCheckingNickname(true);
    try {
      const { available } = await checkNicknameDuplicate(trimmedNickname);
      setAvailableNickname(available ? trimmedNickname : null);
      alert(
        available
          ? "사용할 수 있는 닉네임이에요."
          : "이미 사용 중인 닉네임이에요.",
      );
    } catch {
      setAvailableNickname(null);
      alert("중복 확인에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setIsCheckingNickname(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;

    if (selectedImageUrl) {
      try {
        saveProfileImage(me.memberId, selectedImageUrl);
      } catch {
        alert("프로필 이미지를 저장하지 못했어요. 다른 이미지를 선택해 주세요.");
        return;
      }
    }

    if (!isNicknameChanged) {
      alert("프로필 이미지를 저장했어요.");
      router.push("/my");
      return;
    }

    updateMeMutation.mutate(
      { nickname: trimmedNickname },
      { onSuccess: () => router.push("/my") },
    );
  };

  const handleWithdraw = () => {
    if (deleteMeMutation.isPending) return;
    const confirmed = window.confirm(
      "정말 탈퇴할까요? 작성한 평점과 즐겨찾기가 모두 삭제되며 복구할 수 없어요.",
    );
    if (!confirmed) return;

    deleteMeMutation.mutate();
  };

  return (
    <main className="flex min-h-[calc(100vh-91px)] flex-col bg-[#f6f7f9] px-5 py-10 md:px-[80px]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between gap-16">
        <form onSubmit={handleSubmit} noValidate>
          <div className="flex items-start justify-between pb-10">
            <div className="flex flex-col gap-1">
              <h1 className="text-[34px] font-bold tracking-[-1.53px] text-[#17191e]">
                내 정보 수정
              </h1>
              <p className="text-sm font-normal text-[#606774]">
                닉네임과 프로필 이미지만 변경할 수 있어요.
              </p>
            </div>

            <button
              type="submit"
              disabled={!canSubmit}
              className="flex h-[42px] cursor-pointer items-center justify-center rounded-lg border-0 bg-[#2563eb] px-4 text-sm font-extrabold text-white transition-colors enabled:hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:bg-[#d9e5ff]"
            >
              {isSaving ? "저장 중" : "변경사항 저장"}
            </button>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center py-4">
              <div className="relative">
                <ProfileAvatar
                  src={previewUrl}
                  size={96}
                  alt="프로필 미리보기"
                  className={cn(isProcessingImage && "opacity-50")}
                />

                <button
                  type="button"
                  disabled={isProcessingImage}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="프로필 이미지 변경"
                  className="absolute right-0 bottom-0 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#17191e] bg-white text-[#17191e] hover:bg-[#f6f7f9] disabled:cursor-wait"
                >
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                  </svg>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleSelectProfileImage}
                  className="hidden"
                />
              </div>

              <span className="mt-3 text-sm font-extrabold text-[#17191e]">
                프로필 이미지
              </span>
              <span className="mt-0.5 text-[11px] font-normal text-[#969da8]">
                선택 사항 · 최대 5MB · 이 브라우저에만 저장돼요
              </span>
            </div>

            <div className="flex w-full flex-col gap-5">
              <div className="flex flex-col items-start gap-2 self-stretch w-full">
                <label
                  htmlFor="nickname"
                  className="text-[13px] font-extrabold text-[#17191e] leading-normal"
                >
                  닉네임
                </label>
                <div
                  className={cn(
                    "min-h-12 gap-[9px] px-[13px] py-3.5 bg-white rounded-lg border border-solid flex items-center self-stretch w-full",
                    showNicknameError ? "border-[#d92d20]" : "border-[#e3e6eb]",
                  )}
                >
                  <input
                    id="nickname"
                    name="nickname"
                    type="text"
                    value={nickname}
                    placeholder="2–12자"
                    disabled={isCheckingNickname}
                    aria-invalid={showNicknameError}
                    onChange={(e) => setNickname(e.target.value)}
                    className="flex-1 w-full bg-transparent border-0 outline-none text-sm font-normal text-[#17191e] placeholder:text-[#969da8] disabled:opacity-50"
                  />
                  <button
                    type="button"
                    disabled={!isNicknameValid || isCheckingNickname}
                    onClick={handleCheckDuplicate}
                    aria-label="닉네임 중복 확인"
                    className="inline-flex items-center justify-center shrink-0 bg-transparent border-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="font-extrabold text-[#2563eb] text-xs whitespace-nowrap">
                      {isCheckingNickname ? "확인 중" : "중복 확인"}
                    </span>
                  </button>
                </div>
                {showNicknameError ? (
                  <p
                    className="text-[11px] font-normal text-[#d92d20]"
                    role="alert"
                  >
                    닉네임은 2–12자로 입력해 주세요
                  </p>
                ) : (
                  isNicknameChanged &&
                  !isNicknameConfirmed && (
                    <p className="text-[11px] font-normal text-[#969da8]">
                      닉네임을 바꾸려면 중복 확인을 해 주세요
                    </p>
                  )
                )}
              </div>

              <div className="flex flex-col items-start gap-2 self-stretch w-full">
                <label
                  htmlFor="email"
                  className="text-[13px] font-extrabold text-[#17191e] leading-normal"
                >
                  이메일
                </label>
                <div className="min-h-12 px-[13px] py-3.5 bg-[#f6f7f9] rounded-lg border border-[#e3e6eb] border-solid flex items-center self-stretch w-full">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={me.email}
                    readOnly
                    className="flex-1 w-full bg-transparent border-0 outline-none text-sm font-normal text-[#606774]"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#f97066] bg-[#fef3f2] px-6 py-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-sm font-extrabold text-[#d92d20]">회원 탈퇴</h2>
            <p className="text-xs font-normal text-[#d92d20]">
              탈퇴하면 작성한 평점, 후기와 즐겨찾기가 모두 삭제되며 복구할 수
              없습니다.
            </p>
          </div>
          <button
            type="button"
            disabled={deleteMeMutation.isPending}
            onClick={handleWithdraw}
            className="cursor-pointer rounded-lg border border-[#f97066] bg-white px-4 py-2.5 text-xs font-extrabold text-[#d92d20] transition-colors hover:bg-[#fee4e2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleteMeMutation.isPending ? "탈퇴 처리 중" : "회원 탈퇴"}
          </button>
        </section>
      </div>
    </main>
  );
}
