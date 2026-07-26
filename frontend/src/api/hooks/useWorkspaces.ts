import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "../client";
import type { Board, Role, Workspace, WorkspaceDetail } from "../types";

export const useWorkspaces = () =>
  useQuery({
    queryKey: ["workspaces"],
    queryFn: async () => (await apiClient.get<{ workspaces: Workspace[] }>("/workspaces")).data.workspaces,
  });

export const useWorkspace = (workspaceId: string | undefined) =>
  useQuery({
    queryKey: ["workspace", workspaceId],
    queryFn: async () =>
      (await apiClient.get<{ workspace: WorkspaceDetail }>(`/workspaces/${workspaceId}`)).data.workspace,
    enabled: Boolean(workspaceId),
  });

export const useCreateWorkspace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) =>
      (await apiClient.post<{ workspace: Workspace }>("/workspaces", { name })).data.workspace,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
  });
};

export const useInviteToWorkspace = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { email: string; role: Role }) =>
      (await apiClient.post(`/workspaces/${workspaceId}/invite`, input)).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["workspace", workspaceId] }),
  });
};

export const useBoards = (workspaceId: string | undefined) =>
  useQuery({
    queryKey: ["boards", workspaceId],
    queryFn: async () =>
      (await apiClient.get<{ boards: Board[] }>(`/workspaces/${workspaceId}/boards`)).data.boards,
    enabled: Boolean(workspaceId),
  });

export const useCreateBoard = (workspaceId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) =>
      (await apiClient.post<{ board: Board }>(`/workspaces/${workspaceId}/boards`, { name })).data.board,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["boards", workspaceId] }),
  });
};
