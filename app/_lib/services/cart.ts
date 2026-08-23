import api from "@/lib/api";
import { AddToCartRequest, APIResponse, CartItem } from "../types";

export const addToCart = async (payload: AddToCartRequest) => {
  const res = await api.post<APIResponse<unknown>>("/v1/cart/add", payload);
  return res.data;
};

export const getCart = async () => {
  const res = await api.get<APIResponse<CartItem[]>>("/v1/cart");
  return res.data.data;
};

export const removeFromCart = async (id: string) => {
  const res = await api.delete<APIResponse<unknown>>(`/v1/cart/${id}`);
  return res.data;
};
