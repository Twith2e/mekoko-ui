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
