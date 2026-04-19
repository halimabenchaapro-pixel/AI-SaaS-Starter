"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PricingCards } from "@/components/PricingCards";
import { useUser } from "@/hooks/useUser";
import { useUsage } from "@/hooks/useUsage";
import { Loader2, CreditCard } from "lucide-react";
import api from "@/lib/api";

export default function BillingPage() {
  const { data: user } = useUser();
  const { data: usage } = useUsage();
  const [loading, setLoading] = useState(false);

  const plan = user?.subscription?.plan || "free";
  const isPaid = plan === "pro" || plan === "starter";

  const priceIds: Record<string, string> = {
    starter: process.env.NEXT_PUBLIC_STRIPE_STARTER_PRICE_ID || "",
    pro: process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || "",
  };

  const handleUpgrade = async (tier: string = "pro") => {
    setLoading(true);
    try {
      const { data } = await api.post("/billing/create-checkout", {
        price_id: priceIds[tier] || priceIds.pro,
      });
      window.location.href = data.checkout_url;
    } catch {
      alert("Failed to create checkout session");
    } finally {
      setLoading(false);
    }
  };

  const handleManage = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/billing/portal");
      window.location.href = data.portal_url;
    } catch {
      alert("Failed to open billing portal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Billing</h1>
        <p className="text-muted-foreground mt-1">
          Manage your subscription and usage
        </p>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Current Plan
              </CardTitle>
              <CardDescription>
                {isPaid
                  ? plan === "pro"
                    ? "You have unlimited access to all features"
                    : "You have 100 requests per day"
                  : "Free plan with 10 requests per day"}
              </CardDescription>
            </div>
            <Badge
              className={
                isPaid
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-secondary text-secondary-foreground"
              }
            >
              {plan.charAt(0).toUpperCase() + plan.slice(1)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Today</p>
              <p className="text-2xl font-bold">
                {usage?.today_count || 0}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  {isPaid ? "requests" : `/ ${usage?.limit || 10}`}
                </span>
              </p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Total Requests</p>
              <p className="text-2xl font-bold">{usage?.logs?.length || 0}</p>
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm text-muted-foreground">Plan Status</p>
              <p className="text-2xl font-bold capitalize">
                {user?.subscription?.status || "active"}
              </p>
            </div>
          </div>

          {isPaid && (
            <Button
              className="mt-4"
              variant="outline"
              onClick={handleManage}
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Manage Subscription
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Pricing Cards */}
      <div>
        <h2 className="text-xl font-semibold mb-6">Plans</h2>
        <PricingCards
          currentPlan={plan}
          onUpgrade={handleUpgrade}
          onManage={handleManage}
        />
      </div>
    </div>
  );
}
