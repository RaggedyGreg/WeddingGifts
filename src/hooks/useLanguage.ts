import { useCallback, useEffect, useState } from "react";
import type { LanguageIndex, Translate } from "@/types/registry";

const storageKey = "wedding-registry-language";

function getLanguageFromBrowser(): LanguageIndex {
  const savedLanguage = localStorage.getItem(storageKey);
  if (savedLanguage === "es-AR") return 0;
  if (savedLanguage === "en") return 1;

  const preferences = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const preference of preferences) {
    if (preference.startsWith("es")) return 0;
    if (preference.startsWith("en")) return 1;
  }
  return 0;
}

export function useLanguage() {
  const [language, setLanguage] = useState<LanguageIndex>(getLanguageFromBrowser);

  useEffect(() => {
    document.documentElement.lang = language === 0 ? "es-AR" : "en";
  }, [language]);

  const translate = useCallback<Translate>(
    (spanish, english) => (language === 0 ? spanish : english),
    [language],
  );

  const chooseLanguage = useCallback((nextLanguage: LanguageIndex) => {
    setLanguage(nextLanguage);
    localStorage.setItem(storageKey, nextLanguage === 0 ? "es-AR" : "en");
  }, []);

  return { language, translate, chooseLanguage };
}
