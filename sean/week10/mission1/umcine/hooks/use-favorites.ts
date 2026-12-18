"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite } from "@/lib/api/favorites/add-favorite";
import { getFavoriteStatus } from "@/lib/api/favorites/get-favorite-status";
import { getFavorites } from "@/lib/api/favorites/get-favorites";
import { removeFavorite } from "@/lib/api/favorites/remove-favorite";
import { useAuthStore } from "@/stores/auth-store";

export function useFavoritesQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["favorites"],
    queryFn: getFavorites,
    enabled: Boolean(accessToken),
    staleTime: 60 * 1000,
  });
}

export function useFavoriteStatusQuery(movieId: number, enabled = true) {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["favorites", movieId],
    queryFn: () => getFavoriteStatus(movieId),
    enabled: Boolean(accessToken) && enabled,
    staleTime: 60 * 1000,
  });
}

export function useToggleFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      movieId,
      isFavorite,
    }: {
      movieId: number;
      isFavorite: boolean;
    }) => {
      if (isFavorite) {
        await removeFavorite(movieId);
      } else {
        await addFavorite(movieId);
      }
    },
    onSuccess: () => {
      // ["favorites"]로 무효화하면 ["favorites", movieId]까지 함께 갱신됩니다.
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
    onError: () => {
      alert("즐겨찾기 처리에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
