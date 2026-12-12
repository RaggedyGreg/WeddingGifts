import { GiftCard } from "@/components/GiftCard";
import { labelClass } from "@/components/styles";
import type { Gift, LanguageIndex } from "@/types/registry";
import { getSiteText, type SiteCopy } from "@/content/siteCopy";

type GiftCatalogProps = {
  catalogError: string;
  gifts: Gift[];
  language: LanguageIndex;
  onSelectGift: (gift: Gift) => void;
  siteCopy: SiteCopy;
};

export function GiftCatalog({
  catalogError,
  gifts,
  language,
  onSelectGift,
  siteCopy,
}: GiftCatalogProps) {
  return (
    <section id="gifts" className="scroll-mt-24 bg-bone px-5 py-16 md:py-24">
      <div className="mx-auto max-w-[1160px]">
        <div className="mb-10 text-center md:mb-12">
          <p className={labelClass}>{getSiteText(siteCopy, "catalogEyebrow", language)}</p>
          <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-[-.04em] text-forest md:text-5xl">
            {getSiteText(siteCopy, "catalogTitle", language)}
          </h2>
          <p className="mx-auto mt-4 max-w-[50ch] text-base font-light leading-7 text-slate md:text-lg">
            {getSiteText(siteCopy, "catalogIntro", language)}
          </p>
        </div>
        {catalogError && (
          <p role="status" className="mb-6 text-center text-sm">
            {getSiteText(siteCopy, "catalogError", language)}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map(
            (gift) =>
              gift.isActive && (
                <GiftCard
                  key={gift.id}
                  gift={gift}
                  language={language}
                  onSelect={onSelectGift}
                  siteCopy={siteCopy}
                />
              ),
          )}
        </div>
      </div>
    </section>
  );
}
