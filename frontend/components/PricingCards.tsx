"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PricingCardsProps {
  currentPlan?: string;
  onUpgrade?: (plan: string) => void;
  onManage?: () => void;
}

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Perfect for trying out ScribeAI",
    features: [
      "10 requests per day",
      "3 AI tools (summarize, rewrite, expand)",
      "Standard response speed",
      "Community support",
    ],
    cta: "Get Started",
    popular: false,
    tier: "free",
  },
  {
    name: "Starter",
    price: "$4",
    period: "/month",
    description: "For regular users who need more capacity",
    features: [
      "100 requests per day",
      "All 9 AI tools",
      "Standard response speed",
      "Tone customization",
      "Email support",
    ],
    cta: "Upgrade to Starter",
    popular: false,
    tier: "starter",
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    description: "For power users who need unlimited access",
    features: [
      "Unlimited requests",
      "All 9 AI tools",
      "Priority response speed",
      "Tone customization",
      "Priority email support",
      "Early access to new features",
    ],
    cta: "Upgrade to Pro",
    popular: true,
    tier: "pro",
  },
];

export function PricingCards({
  currentPlan,
  onUpgrade,
  onManage,
}: PricingCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
      {plans.map((plan) => {
        const isCurrentPlan =
          currentPlan?.toLowerCase() === plan.name.toLowerCase();
        return (
          <Card
            key={plan.name}
            className={cn(
              "relative flex flex-col",
              plan.popular && "border-primary shadow-lg"
            )}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                Most Popular
              </Badge>
            )}
            <CardHeader>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground ml-1">
                  {plan.period}
                </span>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {isCurrentPlan ? (
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={onManage}
                >
                  {plan.tier !== "free"
                    ? "Manage Subscription"
                    : "Current Plan"}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={
                    plan.tier !== "free"
                      ? () => onUpgrade?.(plan.tier)
                      : undefined
                  }
                  asChild={plan.tier === "free"}
                >
                  {plan.tier === "free" ? (
                    <a href="/signup">{plan.cta}</a>
                  ) : (
                    plan.cta
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
