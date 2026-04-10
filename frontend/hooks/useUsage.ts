"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { UsageData } from "@/types";
import { useAppStore } from "@/store/appStore";

export function useUsage() {
  const { setUsage } = useAppStore();

  return useQuery<UsageData>({
    queryKey: ["usage"],
    queryFn: async () => {
      const { data } = await api.get("/users/usage");
      setUsage(data);
      return data;
    },
    refetchInterval: 1000 * 30, // refetch every 30 seconds
  });
}
