"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { UserWithSubscription } from "@/types";
import { useAppStore } from "@/store/appStore";

export function useUser() {
  const { setUser } = useAppStore();

  return useQuery<UserWithSubscription>({
    queryKey: ["user"],
    queryFn: async () => {
      const { data } = await api.get("/users/me");
      setUser(data);
      return data;
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}
