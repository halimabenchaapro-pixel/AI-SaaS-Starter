import { create } from "zustand";
import { User, UsageData } from "@/types";

interface AppState {
  user: User | null;
  accessToken: string | null;
  usage: UsageData | null;
  isLoading: boolean;

  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  setUsage: (usage: UsageData | null) => void;
  setIsLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  accessToken: null,
  usage: null,
  isLoading: false,

  setUser: (user) => set({ user }),
  setAccessToken: (accessToken) => {
    if (accessToken) {
      localStorage.setItem("access_token", accessToken);
    } else {
      localStorage.removeItem("access_token");
    }
    set({ accessToken });
  },
  setUsage: (usage) => set({ usage }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => {
    localStorage.removeItem("access_token");
    set({ user: null, accessToken: null, usage: null });
  },
}));
