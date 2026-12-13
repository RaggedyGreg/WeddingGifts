import { useEffect, useRef, useState } from "react";
import { AdminPanel } from "@/components/AdminPanel";
import { GiftCheckoutDialog } from "@/components/GiftCheckoutDialog";
import { LandingPage } from "@/components/LandingPage";
import { PaymentReturnDialog, type PaymentReturnInfo } from "@/components/PaymentReturnDialog";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { useGiftCatalog } from "@/hooks/useGiftCatalog";
import { useLanguage } from "@/hooks/useLanguage";
import type { Gift } from "@/types/registry";
import { defaultSiteCopy, mergeSiteCopy, type SiteCopy } from "@/content/siteCopy";
import { getOrderPaymentStatus, getSiteCopy } from "@/services/registryApi";

export default function App() {
  const isWordPressBuild = import.meta.env.MODE.startsWith("wordpress");
  const { language, translate, chooseLanguage } = useLanguage();
  const { gifts, setGifts, catalogError } = useGiftCatalog(translate);
  const [selectedGift, setSelectedGift] = useState<Gift | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [siteCopy, setSiteCopy] = useState<SiteCopy>(defaultSiteCopy);
  const [siteCopyError, setSiteCopyError] = useState("");
  const [paymentReturn, setPaymentReturn] = useState<PaymentReturnInfo | null>(null);
  const paymentReturnDismissed = useRef(false);

  useEffect(() => {
    let active = true;
    getSiteCopy()
      .then((savedCopy) => {
        if (active) setSiteCopy(mergeSiteCopy(savedCopy));
      })
      .catch((reason: unknown) => {
        if (active) {
          setSiteCopyError(
            reason instanceof Error ? reason.message : "Could not load website text.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = siteCopy.pageTitle[language === 0 ? "es" : "en"];
  }, [language, siteCopy]);

  useEffect(() => {
    const parameters = new URLSearchParams(window.location.search);
    const payment = parameters.get("payment");
    const requestedOrderId = parameters.get("order");
    if (!requestedOrderId || !payment || !["success", "pending", "failed"].includes(payment)) return;
    const orderId = requestedOrderId;

    paymentReturnDismissed.current = false;
    if (payment === "failed") {
      setPaymentReturn({ status: "failed" });
      window.history.replaceState({}, "", `${window.location.pathname}${window.location.hash}`);
      return;
    }

    let active = true;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    setPaymentReturn({ status: "checking" });

    async function verifyPayment() {
      try {
        const result = await getOrderPaymentStatus(orderId);
        if (!active || paymentReturnDismissed.current) return;
        const giftName = { es: result.giftName["es-AR"], en: result.giftName.en };
        if (result.status === "APPROVED") {
          setPaymentReturn({ status: "success", giftName });
          window.history.replaceState({}, "", `${window.location.pathname}${window.location.hash}`);
          return;
        }
        if (["FAILED", "CANCELLED", "REFUNDED"].includes(result.status)) {
          setPaymentReturn({ status: "failed" });
          window.history.replaceState({}, "", `${window.location.pathname}${window.location.hash}`);
          return;
        }
        attempts += 1;
        if (attempts >= 30) {
          setPaymentReturn({ status: "pending", giftName });
          return;
        }
        timeout = setTimeout(() => void verifyPayment(), 2000);
      } catch {
        if (!active || paymentReturnDismissed.current) return;
        setPaymentReturn({ status: "error" });
      }
    }

    void verifyPayment();
    return () => {
      active = false;
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  function showHome() {
    setIsAdmin(false);
    window.scrollTo(0, 0);
  }

  function toggleAdmin() {
    setIsAdmin((current) => !current);
    window.scrollTo(0, 0);
  }

  return (
    <>
      <SiteHeader
        language={language}
        onChooseLanguage={chooseLanguage}
        onGoHome={showHome}
        siteCopy={siteCopy}
      />
      <LandingPage
        catalogError={catalogError}
        gifts={gifts}
        isVisible={!isAdmin}
        language={language}
        onSelectGift={setSelectedGift}
        siteCopy={siteCopy}
      />
      {!isWordPressBuild && (
        <AdminPanel
          gifts={gifts}
          isVisible={isAdmin}
          language={language}
          setGifts={setGifts}
          siteCopy={siteCopy}
          setSiteCopy={setSiteCopy}
          siteCopyError={siteCopyError}
          setSiteCopyError={setSiteCopyError}
          translate={translate}
        />
      )}
      <SiteFooter
        isAdmin={isAdmin}
        onToggleAdmin={toggleAdmin}
        language={language}
        siteCopy={siteCopy}
        showAdmin={!isWordPressBuild}
      />
      <GiftCheckoutDialog
        gift={selectedGift}
        language={language}
        onClose={() => setSelectedGift(null)}
        siteCopy={siteCopy}
      />
      <PaymentReturnDialog
        info={paymentReturn}
        language={language}
        onClose={() => {
          paymentReturnDismissed.current = true;
          setPaymentReturn(null);
        }}
        siteCopy={siteCopy}
      />
    </>
  );
}
