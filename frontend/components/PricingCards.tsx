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
  onUpgrade?: () => void;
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
      "Summarize, rewrite, expand",
      "Standard response speed",
      "Community support",
    ],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    description: "For power users who need unlimited access",
    features: [
      "Unlimited requests",
      "Summarize, rewrite, expand",
      "Priority response speed",
      "Tone customization",
      "Priority email support",
      "Early access to new features",
    ],
    cta: "Upgrade to Pro",
    popular: true,
  },
];

export function PricingCards({
  currentPlan,
  onUpgrade,
  onManage,
}: PricingCardsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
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
                  {plan.name === "Pro" ? "Manage Subscription" : "Current Plan"}
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  onClick={plan.popular ? onUpgrade : undefined}
                  asChild={!plan.popular}
                >
                  {plan.popular ? (
                    plan.cta
                  ) : (
                    <a href="/signup">{plan.cta}</a>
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
