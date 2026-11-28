"use client";

import React from "react";

interface StatusBadgeProps {
  icon: React.ReactNode;
  label: string;
  colorClasses: string;
}

export function StatusBadge({ icon, label, colorClasses }: StatusBadgeProps) {
  return (
    <div
      className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${colorClasses}`}
    >
      {icon}
      <span>{label}</span>
    </div>
  );
}
