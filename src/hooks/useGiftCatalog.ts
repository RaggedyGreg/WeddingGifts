import { useEffect, useState } from "react";
import { getGifts } from "@/services/registryApi";
import type { Gift, Translate } from "@/types/registry";
import { starterGifts } from "@/types/registry";

export function useGiftCatalog(translate: Translate) {
  const [gifts, setGifts] = useState(starterGifts);
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    getGifts()
      .then((catalog) => {
        if (!active) return;
        setGifts(catalog);
        setHasLoadError(false);
      })
      .catch(() => {
        if (active) setHasLoadError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const catalogError = hasLoadError
    ? translate(
        "No se pudo cargar el catálogo del servidor. Se muestra la lista guardada localmente.",
        "Could not load the server catalog. Showing the saved local list.",
      )
    : "";

  return { gifts, setGifts, catalogError };
}
