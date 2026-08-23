"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { createOrder, getOrder, getOrders } from "../services/order";

export const useCreateOrder = () =>
  useMutation({ mutationFn: createOrder });

export const useOrder = (publicId: string) =>
  useQuery({
    queryKey: ["order", publicId],
    queryFn: () => getOrder(publicId),
    enabled: !!publicId,
    retry: false,
  });

export const useOrders = (page: number, limit: number) =>
  useQuery({
    queryKey: ["orders", page, limit],
    queryFn: () => getOrders(page, limit),
  });
