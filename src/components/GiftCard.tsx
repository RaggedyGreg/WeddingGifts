import { formatMoney } from "@/utils/format";
import { GiftImage } from "@/components/GiftImage";
import { buttonClass } from "@/components/styles";
import type { Gift, LanguageIndex } from "@/types/registry";
import { getGiftAvailability, getSiteText, type SiteCopy } from "@/content/siteCopy";

type GiftCardProps = {
  gift: Gift;
  language: LanguageIndex;
  onSelect: (gift: Gift) => void;
  siteCopy: SiteCopy;
};

export function GiftCard({ gift, language, onSelect, siteCopy }: GiftCardProps) {
  const availability = getGiftAvailability(siteCopy, gift.quantity, language);

  return (
    <article className="flex flex-col overflow-hidden rounded-[18px] border border-line bg-paper shadow-[0_1px_2px_rgba(52,84,62,0.05),0_10px_30px_rgba(52,84,62,0.06)] transition duration-200 hover:-translate-y-1 hover:border-[#dcd3c4] hover:shadow-[0_2px_6px_rgba(52,84,62,0.07),0_24px_60px_rgba(52,84,62,0.13)]">
      <GiftImage imageUrl={gift.imageUrl} name={gift.names[language]} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className={`w-fit rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[.12em] ${gift.quantity === 0 ? "bg-sand-soft text-[#7e551d]" : "bg-[#e7efe6] text-forest"}`}>
          {availability}
        </p>
        <h3 className="mt-4 font-display text-[22px] font-semibold leading-[1.2] tracking-[-.025em] text-forest-deep">
          {gift.names[language]}
        </h3>
        <p className="mt-2 flex-1 text-sm font-light leading-6 text-slate">{gift.descriptions[language]}</p>
        <p className="py-5 font-display text-2xl font-semibold tracking-[-.03em] text-forest">
          {formatMoney(gift.price, language)}
        </p>
        <button
          className={`${buttonClass} w-full`}
          disabled={gift.quantity === 0}
          onClick={() => onSelect(gift)}
        >
          {gift.quantity === 0 ? availability : getSiteText(siteCopy, "giftAction", language)}
        </button>
      </div>
    </article>
  );
}
