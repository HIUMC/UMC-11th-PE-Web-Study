import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CardSize = "sm" | "md" | "lg";

interface UIStore {
  cardSize: CardSize;
  setCardSize: (size: CardSize) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      cardSize: "md",
      setCardSize: (size) => set({ cardSize: size }),
    }),
    {
      name: "umcine-ui-store",
      storage: createJSONStorage(() => localStorage),
      // auth-store와 같은 이유로 마운트 후 Providers에서 불러옵니다.
      skipHydration: true,
    },
  ),
);
