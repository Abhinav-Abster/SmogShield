"use client";

import { Users2 } from "lucide-react";
import { useDailyChallenge } from "@/hooks/useDailyChallenge";
import { getTranslations } from "@/i18n";
import type { ChallengeItem, CommunityAction, Language } from "@/types";
import { ChallengeChecklistCard } from "./community/ChallengeChecklistCard";
import { NeighborhoodTipsCard } from "./community/NeighborhoodTipsCard";
import { SectionHeader } from "./ui/SectionHeader";

interface CommunitySectionProps {
  communityActions: CommunityAction[];
  cleanAirChallenge: ChallengeItem[];
  language: Language;
}

export function CommunitySection({
  communityActions,
  cleanAirChallenge,
  language,
}: CommunitySectionProps) {
  const t = getTranslations(language).community;
  const { completedIds, toggleTask } = useDailyChallenge();

  return (
    <section
      aria-label={t.ariaLabel}
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      <SectionHeader
        title={t.title}
        subtitle={t.subtitle}
        icon={<Users2 className="w-5 h-5" aria-hidden="true" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NeighborhoodTipsCard actions={communityActions} t={t} />
        <ChallengeChecklistCard
          items={cleanAirChallenge}
          completedIds={completedIds}
          onToggle={toggleTask}
          t={t}
        />
      </div>
    </section>
  );
}
