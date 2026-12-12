import type { LanguageIndex } from "@/types/registry";
import { getSiteText, type SiteCopy } from "@/content/siteCopy";

type SiteHeaderProps = {
  language: LanguageIndex;
  onChooseLanguage: (language: LanguageIndex) => void;
  onGoHome: () => void;
  siteCopy: SiteCopy;
};

export function SiteHeader({
  language,
  onChooseLanguage,
  onGoHome,
  siteCopy,
}: SiteHeaderProps) {
  const languageOptions: { text: string; language: LanguageIndex }[] = [
    { text: "ES", language: 0 },
    { text: "EN", language: 1 },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bone/95 px-5 backdrop-blur-md">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center py-3.5">
        <button
          onClick={onGoHome}
          className="min-h-11 justify-self-start font-display text-xl font-semibold tracking-tight text-forest"
          aria-label={getSiteText(siteCopy, "headerHome", language)}
        >
          {getSiteText(siteCopy, "headerBrand", language)}
        </button>
        <span className="hidden text-[11px] font-semibold uppercase tracking-[.2em] text-slate sm:block">
          {getSiteText(siteCopy, "headerWedding", language)}
        </span>
        <div className="col-start-3 flex items-center justify-self-end overflow-hidden rounded-full border border-line bg-white/70 p-1 text-[10px] font-bold tracking-[.1em]">
          {languageOptions.map(({ text, language: nextLanguage }) => (
            <button
              key={text}
              aria-pressed={language === nextLanguage}
              className={`min-h-9 min-w-10 rounded-full transition-colors ${language === nextLanguage ? "bg-sand text-forest-deep" : "text-muted hover:bg-line-soft hover:text-forest"}`}
              onClick={() => onChooseLanguage(nextLanguage)}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
