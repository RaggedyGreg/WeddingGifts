import { useEffect, useRef, useState, type FormEvent } from "react";
import { startGiftCheckout } from "@/services/registryApi";
import { formatMoney } from "@/utils/format";
import { GiftImage } from "@/components/GiftImage";
import { Sprig } from "@/components/Sprig";
import { buttonClass, fieldClass, labelClass } from "@/components/styles";
import type { Gift, LanguageIndex } from "@/types/registry";
import {
  getGiftAvailability,
  getSiteText,
  interpolateCopy,
  type SiteCopy,
} from "@/content/siteCopy";

type CheckoutStep = "details" | "personalize";

type GiftCheckoutDialogProps = {
  gift: Gift | null;
  language: LanguageIndex;
  onClose: () => void;
  siteCopy: SiteCopy;
};

export function GiftCheckoutDialog({
  gift,
  language,
  onClose,
  siteCopy,
}: GiftCheckoutDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<CheckoutStep>("details");
  const [giverName, setGiverName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (gift) {
      setStep("details");
      setGiverName("");
      setEmail("");
      setMessage("");
      setError("");
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
    }
    if (!gift && dialogRef.current?.open) dialogRef.current.close();
  }, [gift]);

  function closeDialog() {
    dialogRef.current?.close();
    onClose();
  }

  async function submitCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!gift || isSubmitting) return;

    setError("");
    setIsSubmitting(true);

    try {
      const checkoutUrl = await startGiftCheckout({
        giftId: gift.id,
        guestName: giverName,
        guestEmail: email,
        personalizedMessage: message,
      }, language === 0 ? "es" : "en");
      window.location.assign(checkoutUrl);
    } catch (reason) {
      const errorCopy = getSiteText(
        siteCopy,
        reason instanceof TypeError ? "checkoutConnectionError" : "checkoutError",
        language,
      );
      setError(
        interpolateCopy(errorCopy, {
          error: reason instanceof Error ? reason.message : "",
        }),
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="gift-dialog-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-[24px] border border-line bg-paper p-6 text-forest-deep shadow-[0_30px_90px_rgba(30,50,37,0.28)] backdrop:bg-forest-deep/55 backdrop:backdrop-blur-sm sm:p-8"
    >
      {gift && (
        <>
          <div className="mb-3 flex justify-end">
            <button
              className="min-h-11 min-w-11 rounded-full bg-bone text-2xl text-slate transition hover:bg-line hover:text-forest"
              aria-label={getSiteText(siteCopy, "checkoutClose", language)}
              onClick={closeDialog}
            >
              ×
            </button>
          </div>
          {step === "details" ? (
            <>
              <GiftImage imageUrl={gift.imageUrl} name={gift.names[language]} />
              <h2 id="gift-dialog-title" className="mt-5 font-display text-3xl font-semibold tracking-tight text-forest">
                {gift.names[language]}
              </h2>
              <p className="mt-3 leading-7 text-slate">{gift.descriptions[language]}</p>
              <p className="my-4">
                {getGiftAvailability(siteCopy, gift.quantity, language)} ·{" "}
                {formatMoney(gift.price, language)}
              </p>
              <button className={buttonClass} onClick={() => setStep("personalize")}>
                {getSiteText(siteCopy, "checkoutContinue", language)}
              </button>
            </>
          ) : (
            <>
              <h2 id="gift-dialog-title" className="font-display text-3xl font-semibold tracking-tight text-forest">
                {getSiteText(siteCopy, "checkoutTitle", language)}
              </h2>
              {import.meta.env.DEV && (
                <p
                  className="mt-4 rounded-xl border border-sand/30 bg-sand-soft p-4 text-sm text-[#7e551d]"
                  role="note"
                >
                  {getSiteText(siteCopy, "checkoutSandboxNotice", language)}
                </p>
              )}
              <form className="mt-5 space-y-4" onSubmit={submitCheckout}>
                {!import.meta.env.MODE.startsWith("wordpress") && (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-forest">
                      {getSiteText(siteCopy, "checkoutName", language)}
                    </span>
                    <input
                      className={fieldClass}
                      name="guestName"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={giverName}
                      onChange={(event) => setGiverName(event.target.value)}
                    />
                  </label>
                )}
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-forest">
                    {getSiteText(siteCopy, "checkoutEmail", language)}
                  </span>
                  <input
                    className={fieldClass}
                    name="guestEmail"
                    type="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                {!import.meta.env.MODE.startsWith("wordpress") && (
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-forest">
                      {getSiteText(siteCopy, "checkoutMessage", language)}
                    </span>
                    <textarea
                      className={fieldClass}
                      rows={3}
                      maxLength={1000}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder={getSiteText(siteCopy, "checkoutMessagePlaceholder", language)}
                    />
                  </label>
                )}
                <p className="rounded-xl border border-line bg-bone p-4 text-sm text-slate">
                  {interpolateCopy(getSiteText(siteCopy, "checkoutSummary", language), {
                    gift: gift.names[language],
                    price: formatMoney(gift.price, language),
                  })}
                </p>
                {error && (
                  <p role="alert" className="text-sm text-red-700">
                    {error}
                  </p>
                )}
                <button className={buttonClass} disabled={isSubmitting}>
                  {isSubmitting
                    ? getSiteText(siteCopy, "checkoutConnecting", language)
                    : getSiteText(siteCopy, "checkoutPayment", language)}
                </button>
              </form>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
