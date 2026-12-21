// 프로필 이미지를 저장할 백엔드 API가 없어서, 줄인 이미지를 이 브라우저의 localStorage에 회원별로 저장합니다.
// (예전 방식인 blob URL은 새로고침하면 사라져서 이미지가 깨졌습니다.)

const STORAGE_KEY_PREFIX = "umcine-profile-image:";
const CHANGE_EVENT = "umcine:profile-image-change";

export const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;
const PROFILE_IMAGE_SIZE = 256;

function getStorageKey(memberId: number) {
  return `${STORAGE_KEY_PREFIX}${memberId}`;
}

export function readProfileImage(memberId: number) {
  return localStorage.getItem(getStorageKey(memberId));
}

export function saveProfileImage(memberId: number, dataUrl: string) {
  localStorage.setItem(getStorageKey(memberId), dataUrl);
  // 같은 탭에서는 storage 이벤트가 오지 않으므로 직접 알려줍니다.
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function removeProfileImage(memberId: number) {
  localStorage.removeItem(getStorageKey(memberId));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeProfileImage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/**
 * 선택한 이미지를 정사각형으로 잘라 작은 JPEG data URL로 바꿉니다.
 * localStorage 용량(약 5MB)을 넘지 않도록 256px로 줄여 저장합니다.
 */
export async function toProfileImageDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("이미지 파일만 선택할 수 있어요.");
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    throw new Error("5MB 이하의 이미지를 선택해 주세요.");
  }

  const bitmap = await createImageBitmap(file);
  const cropSize = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = PROFILE_IMAGE_SIZE;
  canvas.height = PROFILE_IMAGE_SIZE;

  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("이미지를 처리하지 못했어요.");
  }

  context.drawImage(
    bitmap,
    (bitmap.width - cropSize) / 2,
    (bitmap.height - cropSize) / 2,
    cropSize,
    cropSize,
    0,
    0,
    PROFILE_IMAGE_SIZE,
    PROFILE_IMAGE_SIZE,
  );
  bitmap.close();

  return canvas.toDataURL("image/jpeg", 0.85);
}
