"use client";

import { useQuery } from "@tanstack/react-query";
import { getAvailableColors } from "../services/products";

export const useAvailableColors = () =>
  useQuery({
    queryKey: ["products", "colors"],
    queryFn: getAvailableColors,
    staleTime: 5 * 60 * 1000,
  });
