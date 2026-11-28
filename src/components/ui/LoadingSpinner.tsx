"use client";

interface LoadingSpinnerProps {
  label: string;
}

export function LoadingSpinner({ label }: LoadingSpinnerProps) {
  return (
    <span className="flex items-center justify-center gap-2.5">
      <span
        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
