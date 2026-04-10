"use client";

import { useState } from "react";
import { AiToolPanel } from "@/components/AiToolPanel";
import { UsageBar } from "@/components/UsageBar";
import { UpgradeModal } from "@/components/UpgradeModal";
import { useUsage } from "@/hooks/useUsage";

export default function DashboardPage() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { data: usage } = useUsage();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">AI Writing Tools</h1>
        <p className="text-muted-foreground mt-1">
          Summarize, rewrite, or expand any text with Claude AI
        </p>
      </div>

      {/* Usage Bar */}
      {usage && (
        <UsageBar
          used={usage.today_count}
          limit={usage.limit}
          plan={usage.plan}
        />
      )}

      {/* AI Tool Panel */}
      <AiToolPanel onLimitReached={() => setShowUpgradeModal(true)} />

      {/* Upgrade Modal */}
      <UpgradeModal
        open={showUpgradeModal}
        onOpenChange={setShowUpgradeModal}
      />
    </div>
  );
}
