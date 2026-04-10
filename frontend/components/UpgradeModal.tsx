"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Zap } from "lucide-react";
import api from "@/lib/api";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function UpgradeModal({ open, onOpenChange }: UpgradeModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/billing/create-checkout", {
        price_id: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || "",
      });
      window.location.href = data.checkout_url;
    } catch {
      router.push("/billing");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Zap className="h-6 w-6 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center">
            You&apos;ve used all 10 free requests today
          </DialogTitle>
          <DialogDescription className="text-center">
            Upgrade to Pro for unlimited AI requests, priority speed, and tone
            customization.
          </DialogDescription>
        </DialogHeader>
        <div className="rounded-lg border p-4 bg-muted/50">
          <div className="text-center">
            <span className="text-3xl font-bold">$9</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Zap className="h-3 w-3 text-primary" /> Unlimited requests
            </li>
            <li className="flex items-center gap-2">
              <Zap className="h-3 w-3 text-primary" /> Priority speed
            </li>
            <li className="flex items-center gap-2">
              <Zap className="h-3 w-3 text-primary" /> Tone customization
            </li>
          </ul>
        </div>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          <Button onClick={handleUpgrade} disabled={loading} className="w-full">
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Upgrade to Pro — $9/month
          </Button>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="w-full"
          >
            Wait until tomorrow
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
