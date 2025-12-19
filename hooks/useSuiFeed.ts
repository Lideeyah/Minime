"use client";

import { useEffect, useState } from "react";

type FeedItem = {
  id: string;
  type: string;
  timestamp: number;
  payload: Record<string, unknown>;
};

type SuiFeed = {
  memories: FeedItem[];
  automations: FeedItem[];
};

export function useSuiFeed(pollInterval = 15000) {
  const [data, setData] = useState<SuiFeed | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    let stopped = false;

    async function load() {
      try {
        setIsLoading(true);
        const res = await fetch("/api/sui/feed", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Failed to load Sui feed");
        }
        const payload = (await res.json()) as SuiFeed;
        if (!stopped) {
          setData(payload);
          setError(null);
        }
      } catch (err) {
        if (!stopped) {
          setError(err instanceof Error ? err.message : "Unable to load Sui feed");
        }
      } finally {
        if (!stopped) {
          setIsLoading(false);
          timer = setTimeout(load, pollInterval);
        }
      }
    }

    load();

    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [pollInterval]);

  return { data, isLoading, error };
}
