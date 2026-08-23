"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { initializePayment, verifyPayment } from "../services/payment";

export const useInitializePayment = () =>
  useMutation({ mutationFn: initializePayment });

const POLL_INTERVAL_MS = 4000;
const POLL_CAP_MS = 2 * 60 * 1000;

export const useVerifyPayment = (reference: string | null) => {
  // Persists across renders so the polling cap is measured from the first
  // mount, not recomputed on every render.
  const startedAt = useRef(Date.now());

  const query = useQuery({
    queryKey: ["payment", "verify", reference],
    queryFn: () => verifyPayment(reference as string),
    enabled: !!reference,
    refetchInterval: (q) => {
      const status = q.state.data?.payment_status;
      if (status !== "pending") return false;
      if (Date.now() - startedAt.current > POLL_CAP_MS) return false;
      return POLL_INTERVAL_MS;
    },
  });

  const timedOut =
    query.data?.payment_status === "pending" &&
    Date.now() - startedAt.current > POLL_CAP_MS;

  return { ...query, timedOut };
};
