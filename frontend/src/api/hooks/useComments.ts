import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import { getSocket } from "../socket";
import type { Comment } from "../types";

const commentsQueryKey = (itemId: string | undefined) => ["comments", itemId];

export const useComments = (itemId: string | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!itemId) return undefined;
    const socket = getSocket();
    const handler = (comment: Comment) => {
      if (comment.itemId !== itemId) return;
      queryClient.invalidateQueries({ queryKey: commentsQueryKey(itemId) });
    };
    socket?.on("comment:added", handler);
    return () => {
      socket?.off("comment:added", handler);
    };
  }, [itemId, queryClient]);

  return useQuery({
    queryKey: commentsQueryKey(itemId),
    queryFn: async () => (await apiClient.get<{ comments: Comment[] }>(`/items/${itemId}/comments`)).data
      .comments,
    enabled: Boolean(itemId),
  });
};

export const useAddComment = (itemId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: string) =>
      (await apiClient.post<{ comment: Comment }>(`/items/${itemId}/comments`, { body })).data.comment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: commentsQueryKey(itemId) }),
  });
};
