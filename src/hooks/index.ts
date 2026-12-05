import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getFavoriteChannels, getFavoriteIds, loadChannelCatalog, toggleFavorite
} from "../features/channels";

export function useChannels() {
  return useQuery({
    queryKey: ["channels"], queryFn: loadChannelCatalog,
    staleTime: 6 * 60 * 60 * 1000, gcTime: 24 * 60 * 60 * 1000, retry: 1
  });
}
export function useFavoriteIds() {
  return useQuery({ queryKey: ["favorite-ids"], queryFn: getFavoriteIds, staleTime: 0 });
}
export function useFavoriteChannels() {
  return useQuery({ queryKey: ["favorite-channels"], queryFn: getFavoriteChannels, staleTime: 0 });
}
export function useToggleFavorite() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: toggleFavorite,
    onSuccess: async () => Promise.all([
      client.invalidateQueries({ queryKey: ["favorite-ids"] }),
      client.invalidateQueries({ queryKey: ["favorite-channels"] })
    ])
  });
}