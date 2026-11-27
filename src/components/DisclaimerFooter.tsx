"use client";

import React from "react";
import { Language } from "@/types";
import { Shield, Lock, HeartPulse } from "lucide-react";

interface DisclaimerFooterProps {
  language: Language;
}

export function DisclaimerFooter({ language }: DisclaimerFooterProps) {
  const isHindi = language === "hi";

  return (
    <footer className="mt-12 pt-8 pb-12 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Medical & Safety Disclaimer */}
        <div className="p-5 clay-card-sm flex items-start gap-3.5">
          <div className="p-2 rounded-xl clay-well text-red-500 shrink-0">
            <HeartPulse className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
              {isHindi ? "महत्वपूर्ण स्वास्थ्य डिस्क्लेमर" : "Important Health & Safety Disclaimer"}
            </div>
            <p className="mt-1 leading-relaxed text-xs">
              {isHindi
                ? "यह सामान्य मार्गदर्शन है, चिकित्सा सलाह नहीं। SmogShield केवल पर्यावरण और जीवनशैली से संबंधित सुझाव देता है। यदि परिवार में किसी को सांस लेने में तकलीफ, गंभीर खांसी या सीने में जकड़न हो, तो तुरंत योग्य चिकित्सक या आपातकालीन अस्पताल से संपर्क करें।"
                : "General guidance, not medical advice. SmogShield provides environmental heuristics and lifestyle mitigation routines. If anyone experiences acute respiratory distress, severe wheezing, or chest pain, seek immediate professional medical attention."}
            </p>
          </div>
        </div>

        {/* Privacy & Methodology Guarantee */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-2.5 p-4 clay-well">
            <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {isHindi ? "गोपनीयता नीति:" : "Privacy Commitment:"}
              </span>{" "}
              {isHindi
                ? "कोई व्यक्तिगत डेटा संगृहीत नहीं किया जाता। केवल शहर-स्तरीय स्थान का उपयोग होता है और कोई ट्रैकिंग नहीं की जाती।"
                : "Zero personal data stored. Location is queried strictly at the city-level with no persistent tracking or user profile logging."}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-4 clay-well">
            <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {isHindi ? "पारदर्शी गणनाएं:" : "Transparent Scientific Impact:"}
              </span>{" "}
              {isHindi
                ? "सभी प्रभाव आंकड़े वैज्ञानिक अनुसंधान और EPA/IPCC मानकों पर आधारित हैं।"
                : "All emissions avoided and exposure reduction numbers are calculated using documented IPCC and WHO air quality research."}
            </div>
          </div>
        </div>

        <div className="text-center pt-2 font-mono text-[11px] text-slate-500 dark:text-slate-500">
          SmogShield • Open-Meteo Telemetry & Google Gemini Plan Engine
        </div>
      </div>
    </footer>
  );
}
