import { Sprig } from "@/components/Sprig";
import { getSiteText, type SiteCopy } from "@/content/siteCopy";

type SiteFooterProps = {
  isAdmin: boolean;
  onToggleAdmin: () => void;
  language: 0 | 1;
  siteCopy: SiteCopy;
  showAdmin?: boolean;
};

export function SiteFooter({
  isAdmin,
  onToggleAdmin,
  language,
  siteCopy,
  showAdmin = true,
}: SiteFooterProps) {
  return (
    <footer className="bg-forest-deep px-5 py-12 text-center text-white">
      <Sprig className="mx-auto text-white/80" />
      <p className="mt-3 font-display text-2xl font-semibold tracking-tight">
        {getSiteText(siteCopy, "footerBrand", language)}
      </p>
      <p className="mt-2 text-sm text-white/75">
        {getSiteText(siteCopy, "footerSignoff", language)}
      </p>
      {showAdmin && (
        <button
          className="mt-5 min-h-11 rounded-full border border-white/25 px-5 text-xs font-semibold tracking-wide text-white/80 transition hover:border-sand hover:text-sand"
          onClick={onToggleAdmin}
        >
          {getSiteText(siteCopy, isAdmin ? "footerBack" : "footerAdmin", language)}
        </button>
      )}
    </footer>
  );
}
