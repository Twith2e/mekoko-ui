import api from "@/lib/api";
import {
  APIResponse,
  InitializePaymentRequest,
  InitializePaymentResponse,
  VerifyPaymentResponse,
} from "../types";

export const initializePayment = async (payload: InitializePaymentRequest) => {
  const res = await api.post<APIResponse<InitializePaymentResponse>>(
    "/v1/payment/initialize",
    payload,
  );
  return res.data.data;
};

export const verifyPayment = async (reference: string) => {
  const res = await api.get<APIResponse<VerifyPaymentResponse>>(
    `/v1/payment/verify/${reference}`,
  );
  return res.data.data;
};
