import { GiftCatalog } from "@/components/GiftCatalog";
import { Sprig } from "@/components/Sprig";
import { labelClass } from "@/components/styles";
import type { Gift, LanguageIndex } from "@/types/registry";
import { getSiteText, type SiteCopy } from "@/content/siteCopy";

type LandingPageProps = {
  catalogError: string;
  gifts: Gift[];
  isVisible: boolean;
  language: LanguageIndex;
  onSelectGift: (gift: Gift) => void;
  siteCopy: SiteCopy;
};

export function LandingPage({
  catalogError,
  gifts,
  isVisible,
  language,
  onSelectGift,
  siteCopy,
}: LandingPageProps) {
  const weddingImageUrl =
    import.meta.env.MODE.startsWith("wordpress")
      ? `${window.WEDDING_REGISTRY_CONFIG?.assetBaseUrl ?? "/wedding-gifts/"}wedding.png`
      : "/wedding.png";

  return (
    <main hidden={!isVisible}>
      <section className="relative isolate flex h-[82svh] min-h-[620px] max-h-[900px] items-end overflow-hidden bg-forest-deep text-white">
        <img
          src={weddingImageUrl}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[center_45%]"
          onError={(event) => {
            event.currentTarget.hidden = true;
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,50,37,0.12)_5%,rgba(30,50,37,0.18)_38%,rgba(30,50,37,0.86)_100%)]"
        />
        <div className="relative mx-auto w-full max-w-[1160px] px-6 pb-12 pt-16 sm:px-8 sm:pb-16 md:pb-40">
          <Sprig className="mb-4 text-white/80" />
          <p className="text-[11px] font-bold uppercase tracking-[.24em] text-white/80">
            {getSiteText(siteCopy, "heroEyebrow", language)}
          </p>
          <h1 className="mt-4 font-display text-[clamp(3.75rem,8vw,7.5rem)] font-semibold leading-[.92] tracking-[-.055em] text-white">
            {getSiteText(siteCopy, "heroNames", language)}
          </h1>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[.16em] text-white/90">
            {getSiteText(siteCopy, "heroDate", language)}
          </p>
          <div className="my-4 h-px w-14 bg-sand" />
          <p className="max-w-[560px] text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            {getSiteText(siteCopy, "heroIntro", language)}
          </p>
          <a
            href="#gifts"
            className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white px-6 py-3 text-sm font-semibold text-forest shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-sand active:translate-y-0"
          >
            {getSiteText(siteCopy, "heroCta", language)} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <GiftCatalog
        catalogError={catalogError}
        gifts={gifts}
        language={language}
        onSelectGift={onSelectGift}
        siteCopy={siteCopy}
      />
    </main>
  );
}
