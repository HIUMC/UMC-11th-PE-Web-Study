"use client";

import { useUIStore, type CardSize } from "../../stores/ui-store";
import { cn } from "../../utils/cn";

const CARD_SIZE_OPTIONS: { value: CardSize; label: string }[] = [
  { value: "sm", label: "작게" },
  { value: "md", label: "기본" },
  { value: "lg", label: "크게" },
];

export function CardSizeToggle() {
  const cardSize = useUIStore((state) => state.cardSize);
  const setCardSize = useUIStore((state) => state.setCardSize);

  return (
    <div
      className="flex items-center justify-end gap-2"
      role="group"
      aria-label="카드 크기"
    >
      {CARD_SIZE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={cardSize === option.value}
          onClick={() => setCardSize(option.value)}
          className={cn(
            "cursor-pointer rounded px-3 py-1 text-sm",
            cardSize === option.value
              ? "bg-[#2563EB] text-white"
              : "bg-[#F6F7F9] text-[#475569]",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
