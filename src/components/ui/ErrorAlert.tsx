"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorAlertProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorAlert({
  title,
  message,
  retryLabel,
  onRetry,
  className = "",
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className={`p-5 rounded-3xl bg-red-100/80 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-red-950 dark:text-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md ${className}`}
    >
      <div className="flex items-center gap-3">
        <AlertTriangle
          className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0"
          aria-hidden="true"
        />
        <div>
          {title && <h3 className="font-bold text-sm">{title}</h3>}
          <p className="text-xs sm:text-sm font-medium text-red-900 dark:text-red-200 mt-0.5">
            {message}
          </p>
        </div>
      </div>
      {onRetry && retryLabel && (
        <button
          type="button"
          onClick={onRetry}
          className="touch-target px-4 py-2 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-2 transition-colors duration-150 shrink-0 shadow"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
