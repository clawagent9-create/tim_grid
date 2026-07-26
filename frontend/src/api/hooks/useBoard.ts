import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import { getSocket, joinBoardRoom, leaveBoardRoom } from "../socket";
import type { BoardDetail, ColumnType, Group, Item } from "../types";

export const boardQueryKey = (boardId: string | undefined) => ["board", boardId];

export const useBoard = (boardId: string | undefined) =>
  useQuery({
    queryKey: boardQueryKey(boardId),
    queryFn: async () => (await apiClient.get<BoardDetail>(`/boards/${boardId}`)).data,
    enabled: Boolean(boardId),
  });

/**
 * Joins the board's Socket.io room and invalidates the board query on any incoming
 * item/group/column/comment event, per architecture.md §8 (REST stays the source of
 * truth; websockets only signal *when* to refetch).
 */
export const useBoardRealtime = (boardId: string | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!boardId) return undefined;

    const socket = getSocket();
    joinBoardRoom(boardId);

    const invalidate = () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) });

    socket?.on("item:created", invalidate);
    socket?.on("item:updated", invalidate);
    socket?.on("item:deleted", invalidate);
    socket?.on("group:changed", invalidate);
    socket?.on("column:changed", invalidate);

    return () => {
      leaveBoardRoom(boardId);
      socket?.off("item:created", invalidate);
      socket?.off("item:updated", invalidate);
      socket?.off("item:deleted", invalidate);
      socket?.off("group:changed", invalidate);
      socket?.off("column:changed", invalidate);
    };
  }, [boardId, queryClient]);
};

export const useCreateGroup = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) =>
      (await apiClient.post<{ group: Group }>(`/boards/${boardId}/groups`, { name })).data.group,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useCreateColumn = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; type: ColumnType; config?: Record<string, unknown> }) =>
      (await apiClient.post(`/boards/${boardId}/columns`, input)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useCreateItem = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { groupId: string; name: string }) =>
      (await apiClient.post<{ item: Item }>(`/groups/${input.groupId}/items`, { name: input.name })).data
        .item,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useSetItemValue = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { itemId: string; columnId: string; value: unknown }) =>
      (
        await apiClient.put<{ item: Item }>(`/items/${input.itemId}/values/${input.columnId}`, {
          value: input.value,
        })
      ).data.item,
    // Optimistic update so the editing user sees the change immediately (architecture.md §8).
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: boardQueryKey(boardId) });
      const previous = queryClient.getQueryData<BoardDetail>(boardQueryKey(boardId));
      if (previous) {
        queryClient.setQueryData<BoardDetail>(boardQueryKey(boardId), {
          ...previous,
          groups: previous.groups.map((group) => ({
            ...group,
            items: group.items.map((item) =>
              item.id === input.itemId
                ? { ...item, values: { ...item.values, [input.columnId]: input.value } }
                : item
            ),
          })),
        });
      }
      return { previous };
    },
    onError: (_err, _input, context) => {
      if (context?.previous) queryClient.setQueryData(boardQueryKey(boardId), context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useMoveItem = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { itemId: string; groupId: string }) =>
      (await apiClient.patch<{ item: Item }>(`/items/${input.itemId}`, { groupId: input.groupId })).data
        .item,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useDeleteItem = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => apiClient.delete(`/items/${itemId}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};

export const useBulkUpdateItems = (boardId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { itemIds: string[]; columnId: string; value: unknown }) =>
      (await apiClient.post("/items/bulk-update", input)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: boardQueryKey(boardId) }),
  });
};
