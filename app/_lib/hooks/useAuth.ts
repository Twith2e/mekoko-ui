"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearToken, getToken, setToken } from "../auth";
import {
  forgotPassword,
  getProfile,
  loginUser,
  registerUser,
} from "../services/auth";
import { syncLocalCartToServer } from "../cart/storage";
import { AuthData } from "../types";

export const useProfile = () =>
  useQuery({
    queryKey: ["profile", "me"],
    queryFn: getProfile,
    enabled: typeof window !== "undefined" && !!getToken(),
    retry: false,
  });

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: async (data: AuthData) => {
      setToken(data.access_token);
      await syncLocalCartToServer();
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
};

export const useRegister = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerUser,
    onSuccess: async (data: AuthData) => {
      setToken(data.access_token);
      await syncLocalCartToServer();
      queryClient.invalidateQueries({ queryKey: ["profile", "me"] });
    },
  });
};

export const useForgotPassword = () =>
  useMutation({ mutationFn: forgotPassword });

export const useLogout = () => {
  const queryClient = useQueryClient();
  return () => {
    clearToken();
    queryClient.clear();
  };
};
