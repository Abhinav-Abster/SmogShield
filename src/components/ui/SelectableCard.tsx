"use client";

import React from "react";

interface SelectableCardProps {
  selected: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}

export function SelectableCard({
  selected,
  onClick,
  className = "",
  children,
}: SelectableCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`touch-target rounded-2xl transition-all duration-150 ${
        selected
          ? "clay-well ring-2 ring-emerald-500/70 text-emerald-900 dark:text-emerald-200"
          : "clay-btn text-slate-700 dark:text-slate-300"
      } ${className}`}
    >
      {children}
    </button>
  );
}
