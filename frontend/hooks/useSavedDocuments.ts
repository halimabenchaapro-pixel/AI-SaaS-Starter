"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { SavedDocumentsResponse } from "@/types";
import { useAppStore } from "@/store/appStore";

export function useSavedDocuments(
  search?: string,
  offset: number = 0,
  limit: number = 20
) {
  const { setSavedDocuments } = useAppStore();

  return useQuery<SavedDocumentsResponse>({
    queryKey: ["savedDocuments", search, offset, limit],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      params.set("offset", String(offset));
      params.set("limit", String(limit));
      const { data } = await api.get(`/documents?${params.toString()}`);
      setSavedDocuments(data.documents);
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
