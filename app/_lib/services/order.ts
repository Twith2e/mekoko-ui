import api from "@/lib/api";
import {
  APIResponse,
  CreateOrderRequest,
  CreateOrderResponse,
  OrderListResponse,
  OrderResponse,
} from "../types";

export const createOrder = async (payload: CreateOrderRequest) => {
  const res = await api.post<APIResponse<CreateOrderResponse>>(
    "/v1/order/create",
    payload,
  );
  return res.data.data;
};

export const getOrder = async (publicId: string) => {
  const res = await api.get<APIResponse<OrderResponse>>(
    `/v1/order/${publicId}`,
  );
  return res.data.data;
};

export const getOrders = async (page: number, limit: number) => {
  const res = await api.get<OrderListResponse>(
    `/v1/order?page=${page}&limit=${limit}`,
  );
  return res.data;
};
