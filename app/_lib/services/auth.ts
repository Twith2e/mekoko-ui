import api from "@/lib/api";
import {
  APIResponse,
  AuthData,
  LoginRequest,
  Profile,
  RegisterRequest,
} from "../types";

export const registerUser = async (payload: RegisterRequest) => {
  const res = await api.post<APIResponse<AuthData>>(
    "/v1/auth/register",
    payload,
  );
  return res.data.data;
};

export const loginUser = async (payload: LoginRequest) => {
  const res = await api.post<APIResponse<AuthData>>("/v1/auth/login", payload);
  return res.data.data;
};

export const getProfile = async () => {
  const res = await api.get<APIResponse<Profile>>("/v1/profile/me");
  return res.data.data;
};

export const forgotPassword = async (email: string) => {
  const res = await api.post<APIResponse<unknown>>(
    "/v1/auth/password/forgot",
    { email },
  );
  return res.data;
};

export type PasswordPair = { new_password: string; confirm_new_password: string };

/** Sets a new password from the token in a reset email link. */
export const resetPassword = async (payload: PasswordPair & { token: string }) => {
  const res = await api.patch<APIResponse<unknown>>("/v1/auth/password/reset", payload);
  return res.data;
};

export const changePassword = async (payload: PasswordPair & { current_password: string }) => {
  const res = await api.patch<APIResponse<unknown>>("/v1/auth/password/change", payload);
  return res.data;
};

/** Ends this session on the server, which also clears the refresh cookie. */
export const logoutUser = async () => {
  const res = await api.post<APIResponse<unknown>>("/v1/auth/logout");
  return res.data;
};
