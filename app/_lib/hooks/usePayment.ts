"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { initializePayment, verifyPayment } from "../services/payment";

export const useInitializePayment = () =>
  useMutation({ mutationFn: initializePayment });

const POLL_INTERVAL_MS = 4000;
const POLL_CAP_MS = 2 * 60 * 1000;

/** Polls a pending payment every few seconds, for at most two minutes. */
export const useVerifyPayment = (reference: string | null) => {
  // Set by a timer rather than by comparing Date.now() during render.
  const [capReached, setCapReached] = useState(false);

  useEffect(() => {
    if (!reference) return;
    const timer = setTimeout(() => setCapReached(true), POLL_CAP_MS);
    return () => clearTimeout(timer);
  }, [reference]);

  const query = useQuery({
    queryKey: ["payment", "verify", reference],
    queryFn: () => verifyPayment(reference as string),
    enabled: !!reference,
    refetchInterval: (q) =>
      q.state.data?.payment_status === "pending" && !capReached
        ? POLL_INTERVAL_MS
        : false,
  });

  const timedOut = capReached && query.data?.payment_status === "pending";

  return { ...query, timedOut };
};
