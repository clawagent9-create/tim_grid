import { useMutation } from "@tanstack/react-query";
import { apiClient } from "../client";
import type { User } from "../types";

interface AuthResponse {
  user: User;
  token: string;
}

export const useSignup = () =>
  useMutation({
    mutationFn: async (input: { email: string; password: string; displayName: string }) => {
      const { data } = await apiClient.post<AuthResponse>("/auth/signup", input);
      return data;
    },
  });

export const useLogin = () =>
  useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const { data } = await apiClient.post<AuthResponse>("/auth/login", input);
      return data;
    },
  });
