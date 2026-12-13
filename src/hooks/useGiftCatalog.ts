import { useEffect, useState } from "react";
import { getGifts } from "@/services/registryApi";
import type { Gift, Translate } from "@/types/registry";
import { starterGifts } from "@/types/registry";

export function useGiftCatalog(translate: Translate) {
  const isWordPressBuild = import.meta.env.MODE.startsWith("wordpress");
  const [gifts, setGifts] = useState<Gift[]>(isWordPressBuild ? [] : starterGifts);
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
        if (active) {
          if (isWordPressBuild) setGifts([]);
          setHasLoadError(true);
        }
      });

    return () => {
      active = false;
    };
  }, [isWordPressBuild]);

  const catalogError = hasLoadError
    ? isWordPressBuild
      ? translate(
          "No se pudo cargar el catálogo. Volvé a cargar la página para intentarlo nuevamente.",
          "Could not load the gift catalog. Reload the page to try again.",
        )
      : translate(
          "No se pudo cargar el catálogo del servidor. Se muestra la lista guardada localmente.",
          "Could not load the server catalog. Showing the saved local list.",
        )
    : "";

  return { gifts, setGifts, catalogError };
}
