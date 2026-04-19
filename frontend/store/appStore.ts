import { create } from "zustand";
import { User, UsageData, SavedDocument } from "@/types";
import api from "@/lib/api";

interface AppState {
  user: User | null;
  usage: UsageData | null;
  savedDocuments: SavedDocument[] | null;
  isLoading: boolean;

  setUser: (user: User | null) => void;
  setUsage: (usage: UsageData | null) => void;
  setSavedDocuments: (docs: SavedDocument[] | null) => void;
  setIsLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  usage: null,
  savedDocuments: null,
  isLoading: false,

  setUser: (user) => set({ user }),
  setUsage: (usage) => set({ usage }),
  setSavedDocuments: (savedDocuments) => set({ savedDocuments }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    api.post("/auth/logout").catch(() => {});
    set({ user: null, usage: null, savedDocuments: null });
  },
}));
