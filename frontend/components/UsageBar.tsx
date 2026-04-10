"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface UsageBarProps {
  used: number;
  limit: number;
  plan: string;
}

export function UsageBar({ used, limit, plan }: UsageBarProps) {
  if (plan === "pro") {
    return (
      <div className="flex items-center gap-2">
        <Badge className="bg-green-600 hover:bg-green-700">
          Pro — Unlimited
        </Badge>
      </div>
    );
  }

  const percentage = limit > 0 ? (used / limit) * 100 : 0;
  const remaining = Math.max(0, limit - used);
  const isAtLimit = used >= limit;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {used} / {limit} requests used today
        </span>
        <span
          className={
            isAtLimit ? "text-destructive font-medium" : "text-muted-foreground"
          }
        >
          {remaining} remaining
        </span>
      </div>
      <Progress
        value={percentage}
        className={isAtLimit ? "[&>div]:bg-destructive" : ""}
      />
      {isAtLimit && (
        <p className="text-sm text-destructive flex items-center gap-1">
          Daily limit reached.{" "}
          <Link href="/billing" className="underline font-medium">
            Upgrade to Pro
          </Link>{" "}
          for unlimited access.
        </p>
      )}
    </div>
  );
}
