import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import { getSocket } from "../socket";
import type { ActivityEntry } from "../types";

const activityQueryKey = (boardId: string | undefined) => ["activity", boardId];

export const useActivity = (boardId: string | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!boardId) return undefined;
    const socket = getSocket();
    const handler = (entry: ActivityEntry) => {
      queryClient.setQueryData<ActivityEntry[]>(activityQueryKey(boardId), (existing) =>
        existing ? [entry, ...existing] : [entry]
      );
    };
    socket?.on("board:activity", handler);
    return () => {
      socket?.off("board:activity", handler);
    };
  }, [boardId, queryClient]);

  return useQuery({
    queryKey: activityQueryKey(boardId),
    queryFn: async () =>
      (await apiClient.get<{ entries: ActivityEntry[] }>(`/boards/${boardId}/activity`)).data.entries,
    enabled: Boolean(boardId),
  });
};
