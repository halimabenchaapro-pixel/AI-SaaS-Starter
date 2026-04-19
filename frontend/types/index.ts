export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Subscription {
  plan: "free" | "pro" | "enterprise";
  status: "active" | "canceled" | "past_due";
  current_period_end: string | null;
}

export interface UserWithSubscription extends User {
  subscription: Subscription | null;
}

export interface UsageData {
  today_count: number;
  limit: number;
  plan: string;
  logs: UsageLog[];
}

export interface UsageLog {
  id: string;
  action: string;
  tokens_used: number;
  created_at: string;
}

export interface AIRequest {
  text: string;
  action:
    | "summarize"
    | "rewrite"
    | "expand"
    | "grammar"
    | "translate"
    | "change_tone"
    | "generate"
    | "key_points"
    | "headline";
  tone?: "professional" | "casual" | "concise";
  target_language?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface SavedDocument {
  id: string;
  title: string;
  input_text: string;
  output_text: string;
  action: "summarize" | "rewrite" | "expand";
  tone: "professional" | "casual" | "concise" | null;
  created_at: string;
  updated_at: string;
}

export interface SavedDocumentsResponse {
  documents: SavedDocument[];
  total: number;
}
