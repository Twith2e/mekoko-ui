"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearToken, getToken, setToken } from "../auth";
import {
  changePassword,
  forgotPassword,
  getProfile,
  loginUser,
  logoutUser,
  registerUser,
  resetPassword,
} from "../services/auth";
import { clearPendingSync, syncLocalCartToServer } from "../cart/storage";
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

export const useResetPassword = () => useMutation({ mutationFn: resetPassword });

export const useChangePassword = () => useMutation({ mutationFn: changePassword });

/** Ends the server session (best effort), then forgets the token and cached data. */
export const useLogout = () => {
  const queryClient = useQueryClient();
  return async () => {
    if (getToken()) await logoutUser().catch(() => {});
    clearToken();
    // Unsynced adds belong to the account that's signing out.
    clearPendingSync();
    queryClient.clear();
  };
};
