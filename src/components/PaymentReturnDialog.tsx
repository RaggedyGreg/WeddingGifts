import { useEffect, useRef } from "react";
import { buttonClass } from "@/components/styles";
import { getSiteText, interpolateCopy, type SiteCopy } from "@/content/siteCopy";
import type { LanguageIndex } from "@/types/registry";

export type PaymentReturnInfo = {
  status: "checking" | "success" | "pending" | "failed" | "error";
  giftName?: { es: string; en: string };
};

type PaymentReturnDialogProps = {
  info: PaymentReturnInfo | null;
  language: LanguageIndex;
  onClose: () => void;
  siteCopy: SiteCopy;
};

export function PaymentReturnDialog({
  info,
  language,
  onClose,
  siteCopy,
}: PaymentReturnDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (info && dialog && !dialog.open) dialog.showModal();
    if (!info && dialog?.open) dialog.close();
  }, [info]);

  if (!info) return null;

  const copyKeys = {
    checking: ["paymentCheckingTitle", "paymentCheckingMessage"],
    success: ["paymentSuccessTitle", "paymentSuccessMessage"],
    pending: ["paymentPendingTitle", "paymentPendingMessage"],
    failed: ["paymentFailedTitle", "paymentFailedMessage"],
    error: ["paymentErrorTitle", "paymentErrorMessage"],
  } as const;
  const [titleKey, messageKey] = copyKeys[info.status];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="payment-return-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-[24px] border border-line bg-paper p-6 text-forest-deep shadow-[0_30px_90px_rgba(30,50,37,0.28)] backdrop:bg-forest-deep/55 backdrop:backdrop-blur-sm sm:p-8"
    >
      <p className="text-center text-4xl text-sand" aria-hidden="true">
        {info.status === "success" ? "♥" : "✦"}
      </p>
      <h2
        id="payment-return-title"
        className="mt-4 text-center font-display text-3xl font-semibold tracking-tight text-forest"
      >
        {getSiteText(siteCopy, titleKey, language)}
      </h2>
      <p className="mt-3 text-center leading-7 text-slate" role={info.status === "checking" ? "status" : undefined}>
        {getSiteText(siteCopy, messageKey, language)}
      </p>
      {info.status === "success" && info.giftName && (
        <p className="mt-4 rounded-xl border border-line bg-bone p-4 text-center font-medium text-forest">
          {interpolateCopy(getSiteText(siteCopy, "paymentGift", language), {
            gift: info.giftName[language === 0 ? "es" : "en"],
          })}
        </p>
      )}
      {info.status !== "checking" && (
        <button className={`${buttonClass} mt-6 w-full`} onClick={onClose}>
          {getSiteText(siteCopy, "paymentClose", language)}
        </button>
      )}
    </dialog>
  );
}
