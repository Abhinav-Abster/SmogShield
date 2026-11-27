"use client";

import React, { useState, useEffect } from "react";
import { Language } from "@/types";
import {
  Shield,
  Volume2,
  VolumeX,
  Sun,
  Moon,
} from "lucide-react";

interface NavbarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  textToRead?: string;
}

export function Navbar({
  language,
  onLanguageChange,
  textToRead,
}: NavbarProps) {
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      let shouldBeDark = document.documentElement.classList.contains("dark");
      if (typeof window.localStorage !== "undefined" && window.localStorage) {
        const stored = window.localStorage.getItem("theme");
        if (stored === "dark") {
          shouldBeDark = true;
        } else if (stored === "light") {
          shouldBeDark = false;
        } else if (typeof window.matchMedia === "function") {
          shouldBeDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        }
      }

      setIsDark(shouldBeDark);
      document.documentElement.classList.toggle("dark", shouldBeDark);
    } catch {
      // Safe fallback if localStorage is unavailable
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
        window.localStorage?.setItem("theme", nextDark ? "dark" : "light");
      }
    } catch {
      // Safe fallback if localStorage is unavailable
    }
  };

  const toggleSpeech = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    if (!textToRead) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = language === "hi" ? "hi-IN" : "en-US";
    utterance.rate = 0.95;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-clay-light/85 dark:bg-clay-dark/85 border-b border-white/60 dark:border-white/10 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center clay-btn-primary">
            <Shield className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-slate-50">
              SmogShield
            </span>
            <span className="hidden sm:inline-block text-xs font-semibold px-3 py-1 rounded-full clay-well text-emerald-800 dark:text-emerald-300">
              {language === "hi" ? "स्मॉग नेविगेटर" : "Smog & Pollution Navigator"}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Read Aloud Button */}
          {textToRead && (
            <button
              type="button"
              onClick={toggleSpeech}
              aria-label={
                isSpeaking
                  ? language === "hi"
                    ? "आवाज बंद करें"
                    : "Stop read aloud"
                  : language === "hi"
                  ? "योजना बोलकर सुनाएं"
                  : "Read plan aloud"
              }
              aria-pressed={isSpeaking}
              className={`touch-target px-3.5 py-1.5 rounded-2xl text-xs font-semibold flex items-center gap-1.5 ${
                isSpeaking
                  ? "bg-emerald-500 text-white clay-btn-primary animate-pulse"
                  : "clay-btn text-slate-700 dark:text-slate-200"
              }`}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden md:inline">
                    {language === "hi" ? "रोकें" : "Stop"}
                  </span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span className="hidden md:inline">
                    {language === "hi" ? "सुनें" : "Read Aloud"}
                  </span>
                </>
              )}
            </button>
          )}

          {/* Language Selector */}
          <div className="flex rounded-2xl clay-well p-1 gap-1">
            <button
              type="button"
              onClick={() => onLanguageChange("en")}
              aria-label="Switch to English"
              aria-pressed={language === "en"}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors duration-150 ${
                language === "en"
                  ? "clay-card-sm text-slate-900 dark:text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange("hi")}
              aria-label="हिन्दी में बदलें"
              aria-pressed={language === "hi"}
              className={`px-3 py-1 text-xs font-bold rounded-xl transition-colors duration-150 ${
                language === "hi"
                  ? "clay-card-sm text-slate-900 dark:text-white"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              हिन्दी
            </button>
          </div>

          {/* Dark/Light Mode Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="touch-target p-2.5 rounded-2xl clay-btn text-slate-700 dark:text-slate-200 flex items-center justify-center"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
