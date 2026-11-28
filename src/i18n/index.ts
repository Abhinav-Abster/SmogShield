import type { Language } from "@/types";
import { en } from "./en";
import { hi } from "./hi";
import type { Translations } from "./types";

const DICTIONARIES: Record<Language, Translations> = {
  en,
  hi,
};

export function getTranslations(language: Language): Translations {
  return DICTIONARIES[language];
}

export type { Translations };
