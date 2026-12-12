import {
  useEffect,
  useState,
  type FormEvent,
  type SetStateAction,
  type Dispatch,
} from "react";
import { GiftImage } from "@/components/GiftImage";
import { buttonClass, fieldClass, labelClass } from "@/components/styles";
import {
  getAdminGiftRecords,
  getAdminGifts,
  loginAdmin,
  updateAdminGift,
  updateAdminSiteCopy,
} from "@/services/registryApi";
import type { Gift, GiftRecord, LanguageIndex, Translate } from "@/types/registry";
import { formatAvailability, formatMoney } from "@/utils/format";
import {
  mergeSiteCopy,
  siteCopySections,
  type CopyLanguage,
  type SiteCopy,
  type SiteCopyKey,
} from "@/content/siteCopy";

type AdminPanelProps = {
  gifts: Gift[];
  isVisible: boolean;
  language: LanguageIndex;
  setGifts: Dispatch<SetStateAction<Gift[]>>;
  siteCopy: SiteCopy;
  setSiteCopy: Dispatch<SetStateAction<SiteCopy>>;
  siteCopyError: string;
  setSiteCopyError: Dispatch<SetStateAction<string>>;
  translate: Translate;
};

export function AdminPanel({
  gifts,
  isVisible,
  language,
  setGifts,
  siteCopy,
  setSiteCopy,
  siteCopyError,
  setSiteCopyError,
  translate,
}: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [editingGiftId, setEditingGiftId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [records, setRecords] = useState<GiftRecord[]>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsError, setRecordsError] = useState("");
  const [editedSiteCopy, setEditedSiteCopy] = useState(siteCopy);
  const [siteCopySaving, setSiteCopySaving] = useState(false);
  const [siteCopySaveError, setSiteCopySaveError] = useState("");
  const [siteCopySaved, setSiteCopySaved] = useState(false);
  const [savingGiftId, setSavingGiftId] = useState<string | null>(null);
  const [giftSaveError, setGiftSaveError] = useState("");

  useEffect(() => {
    setEditedSiteCopy(siteCopy);
  }, [siteCopy]);

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");

    try {
      await loginAdmin(username, password);
      setIsAuthenticated(true);
      setRecordsLoading(true);
      setRecordsError("");
      try {
        const [loadedRecords, loadedGifts] = await Promise.all([
          getAdminGiftRecords(),
          getAdminGifts(),
        ]);
        setRecords(loadedRecords);
        setGifts(loadedGifts);
      } catch (reason) {
        setRecordsError(
          reason instanceof Error
            ? reason.message
            : translate(
                "No se pudieron cargar los datos de administración.",
                "Could not load administration data.",
              ),
        );
      } finally {
        setRecordsLoading(false);
      }
    } catch (reason) {
      setLoginError(
        reason instanceof Error
          ? reason.message
          : translate("No se pudo iniciar sesión.", "Could not log in."),
      );
    }
  }

  if (!isAuthenticated) {
    return (
      <main hidden={!isVisible} className="mx-auto max-w-md px-5 py-16">
        <div className="rounded-[24px] border border-line bg-paper p-6 shadow-[0_1px_2px_rgba(52,84,62,0.05),0_10px_30px_rgba(52,84,62,0.06)] sm:p-8">
          <p className={labelClass}>{translate("Acceso privado", "Private access")}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-[-.04em] text-forest">
            {translate("Administración", "Administration")}
          </h1>
          <form className="mt-6 space-y-4" onSubmit={submitLogin}>
            <label className="block text-sm font-semibold text-forest">
              <span className="mb-1.5 block">{translate("Usuario", "Username")}</span>
              <input
                className={fieldClass}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
              />
            </label>
            <label className="block text-sm font-semibold text-forest">
              <span className="mb-1.5 block">{translate("Contraseña", "Password")}</span>
              <input
                className={fieldClass}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            {loginError && (
              <p role="alert" className="text-sm text-red-700">
                {loginError}
              </p>
            )}
            <button className={`${buttonClass} w-full`} type="submit">
              {translate("Iniciar sesión", "Log in")}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const approvedRecords = records.filter((record) => record.status === "success");
  const pendingRecords = records.filter((record) => record.status === "pending");
  const limitedRemaining = gifts.reduce(
    (total, gift) =>
      total + (gift.isActive && gift.inventoryType === "LIMITED" ? Math.max(gift.quantity, 0) : 0),
    0,
  );
  const visibleRecords = records
    .filter((record) => !statusFilter || record.status === statusFilter)
    .filter((record) => !dateFilter || record.date === dateFilter)
    .reverse();

  async function saveGift(event: FormEvent<HTMLFormElement>, gift: Gift) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const updatedGift = {
      ...gift,
      names: [String(formData.get("nameEs")), String(formData.get("nameEn"))] as [string, string],
      descriptions: [
        String(formData.get("descriptionEs")),
        String(formData.get("descriptionEn")),
      ] as [string, string],
      price: Number(formData.get("price")),
      initialQuantity:
        gift.inventoryType === "LIMITED"
          ? Number(formData.get("quantity"))
          : gift.initialQuantity,
      quantity:
        gift.inventoryType === "LIMITED"
          ? Math.max(
              0,
              gift.quantity +
                Number(formData.get("quantity")) -
                gift.initialQuantity,
            )
          : -1,
      isActive: formData.has("active"),
    };
    setSavingGiftId(gift.id);
    setGiftSaveError("");
    try {
      await updateAdminGift(updatedGift);
      setGifts((currentGifts) =>
        currentGifts.map((currentGift) => (currentGift.id === gift.id ? updatedGift : currentGift)),
      );
      setEditingGiftId(null);
    } catch (reason) {
      setGiftSaveError(
        reason instanceof Error ? reason.message : translate("No se pudo guardar.", "Could not save."),
      );
    } finally {
      setSavingGiftId(null);
    }
  }

  function changeSiteCopy(key: SiteCopyKey, locale: CopyLanguage, value: string) {
    setEditedSiteCopy((current) => ({
      ...current,
      [key]: { ...current[key], [locale]: value },
    }));
    setSiteCopySaved(false);
  }

  async function saveSiteCopy(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSiteCopySaving(true);
    setSiteCopySaveError("");
    setSiteCopySaved(false);
    try {
      const saved = mergeSiteCopy(await updateAdminSiteCopy(editedSiteCopy));
      setSiteCopy(saved);
      setEditedSiteCopy(saved);
      setSiteCopyError("");
      setSiteCopySaved(true);
    } catch (reason) {
      setSiteCopySaveError(
        reason instanceof Error ? reason.message : translate("No se pudo guardar.", "Could not save."),
      );
    } finally {
      setSiteCopySaving(false);
    }
  }

  const statuses = {
    success: translate("Confirmado", "Confirmed"),
    pending: translate("Pendiente", "Pending"),
    failed: translate("No completado", "Not completed"),
  };

  return (
    <main hidden={!isVisible} className="mx-auto max-w-[1160px] space-y-8 px-5 py-12 text-forest-deep">
      <p className={labelClass}>
        {translate("Administración protegida", "Protected administration")}
      </p>
      <h1 className="-mt-5 font-display text-4xl font-semibold tracking-[-.04em] text-forest">
        {translate("Administración", "Registry administration")}
      </h1>

      <section
        aria-label={translate("Resumen", "Overview")}
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {[
          [translate("Regalos recibidos", "Gifts received"), approvedRecords.length],
          [
            translate("Total recaudado", "Total collected"),
            formatMoney(
              approvedRecords.reduce((sum, record) => sum + record.amount, 0),
              language,
            ),
          ],
          [translate("Pagos pendientes", "Pending payments"), pendingRecords.length],
          [translate("Unidades limitadas", "Limited gifts left"), limitedRemaining],
        ].map(([title, value]) => (
          <div key={title} className="rounded-[18px] border border-line bg-paper p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate">{title}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-forest">{value}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="admin-gifts-heading">
        <h2 id="admin-gifts-heading" className="mb-3 font-display text-2xl font-semibold tracking-tight text-forest">
          {translate("Gestionar regalos", "Manage gifts")}
        </h2>
        {gifts.map((gift) => (
          <article key={gift.id} className="border-t border-line py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="w-20">
                  <GiftImage imageUrl={gift.imageUrl} name={gift.names[language]} />
                </div>
                <div>
                  <strong className="font-display text-lg text-forest">{gift.names[language]}</strong>
                  <p className="mt-1 text-sm text-slate">
                    {formatMoney(gift.price, language)} ·{" "}
                    {formatAvailability(gift.quantity, translate)} ·{" "}
                    {gift.isActive
                      ? translate("Activo", "Active")
                      : translate("Inactivo", "Inactive")}
                  </p>
                </div>
              </div>
              <button
                className={buttonClass}
                onClick={() => setEditingGiftId(editingGiftId === gift.id ? null : gift.id)}
              >
                {translate("Editar", "Edit")}
              </button>
            </div>
            {editingGiftId === gift.id && (
              <form
                className="mt-4 grid gap-3 sm:grid-cols-2"
                onSubmit={(event) => saveGift(event, gift)}
              >
                <label>
                  {translate("Nombre en español", "Spanish name")}
                  <input
                    className={fieldClass}
                    name="nameEs"
                    defaultValue={gift.names[0]}
                    required
                  />
                </label>
                <label>
                  {translate("Nombre en inglés", "English name")}
                  <input
                    className={fieldClass}
                    name="nameEn"
                    defaultValue={gift.names[1]}
                    required
                  />
                </label>
                <label>
                  {translate("Descripción en español", "Spanish description")}
                  <textarea
                    className={fieldClass}
                    name="descriptionEs"
                    defaultValue={gift.descriptions[0]}
                    maxLength={2000}
                    rows={3}
                    required
                  />
                </label>
                <label>
                  {translate("Descripción en inglés", "English description")}
                  <textarea
                    className={fieldClass}
                    name="descriptionEn"
                    defaultValue={gift.descriptions[1]}
                    maxLength={2000}
                    rows={3}
                    required
                  />
                </label>
                <label>
                  {translate("Precio", "Price")}
                  <input
                    className={fieldClass}
                    type="number"
                    min="1"
                    name="price"
                    defaultValue={gift.price}
                    required
                  />
                </label>
                <label>
                  {translate("Cantidad (-1 = ilimitado)", "Quantity (-1 = unlimited)")}
                  <input
                    className={fieldClass}
                    type="number"
                    min="0"
                    name="quantity"
                    defaultValue={gift.initialQuantity}
                    disabled={gift.inventoryType === "UNLIMITED"}
                    required
                  />
                </label>
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" name="active" defaultChecked={gift.isActive} />
                  {translate("Activo", "Active")}
                </label>
                {giftSaveError && (
                  <p role="alert" className="text-sm text-red-700 sm:col-span-2">
                    {giftSaveError}
                  </p>
                )}
                <button className={buttonClass} disabled={savingGiftId === gift.id}>
                  {savingGiftId === gift.id
                    ? translate("Guardando…", "Saving…")
                    : translate("Guardar", "Save")}
                </button>
              </form>
            )}
          </article>
        ))}
      </section>

      <section aria-labelledby="admin-site-copy-heading">
        <h2
          id="admin-site-copy-heading"
          className="font-display text-2xl font-semibold tracking-tight text-forest"
        >
          {translate("Textos del sitio", "Website text")}
        </h2>
        <p className="mb-4 mt-1 text-sm leading-6 text-slate">
          {translate(
            "Editá los textos públicos en español e inglés. Los cambios se guardan en el servidor.",
            "Edit public website text in Spanish and English. Changes are saved on the server.",
          )}
        </p>
        {siteCopyError && (
          <p role="alert" className="mb-4 text-sm text-red-700">
            {siteCopyError}
          </p>
        )}
        <form className="space-y-3" onSubmit={saveSiteCopy}>
          {siteCopySections.map((section) => (
            <details key={section.title.en} className="rounded-2xl border border-line bg-paper p-4">
              <summary className="cursor-pointer font-semibold text-forest">
                {section.title[language === 0 ? "es" : "en"]}
              </summary>
              <div className="mt-4 space-y-4">
                {section.fields.map((field) => (
                  <fieldset key={field.key} className="rounded-xl border border-line-soft p-3">
                    <legend className="px-1 text-sm font-semibold text-forest">
                      {field.label[language === 0 ? "es" : "en"]}
                    </legend>
                    <div className="grid gap-3 md:grid-cols-2">
                      {(["es", "en"] as const).map((locale) => (
                        <label
                          key={locale}
                          className="block text-xs font-semibold uppercase tracking-wide text-slate"
                        >
                          {locale === "es" ? "Español" : "English"}
                          {field.multiline ? (
                            <textarea
                              className={`${fieldClass} mt-1.5`}
                              maxLength={2000}
                              rows={3}
                              required
                              value={editedSiteCopy[field.key][locale]}
                              onChange={(event) =>
                                changeSiteCopy(field.key, locale, event.target.value)
                              }
                            />
                          ) : (
                            <input
                              className={`${fieldClass} mt-1.5`}
                              maxLength={2000}
                              required
                              value={editedSiteCopy[field.key][locale]}
                              onChange={(event) =>
                                changeSiteCopy(field.key, locale, event.target.value)
                              }
                            />
                          )}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </details>
          ))}
          {siteCopySaveError && (
            <p role="alert" className="text-sm text-red-700">
              {siteCopySaveError}
            </p>
          )}
          {siteCopySaved && (
            <p role="status" className="text-sm text-forest">
              {translate("Textos guardados.", "Website text saved.")}
            </p>
          )}
          <button className={buttonClass} disabled={siteCopySaving}>
            {siteCopySaving
              ? translate("Guardando…", "Saving…")
              : translate("Guardar textos", "Save website text")}
          </button>
        </form>
      </section>

      <section aria-labelledby="admin-history-heading">
        <h2 id="admin-history-heading" className="font-display text-2xl font-semibold tracking-tight text-forest">
          {translate("Regalos recibidos", "Gifts received")}
        </h2>
        <p className="mb-4 mt-1 text-sm leading-6 text-slate">
          {translate(
            "Consultá quién envió cada regalo y el mensaje que dejó.",
            "See who sent each gift and the message they left.",
          )}
        </p>
        <div className="flex flex-wrap gap-4">
          <label>
            {translate("Estado", "Status")}
            <select
              className={fieldClass}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">{translate("Todos", "All")}</option>
              {Object.entries(statuses).map(([status, title]) => (
                <option key={status} value={status}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label>
            {translate("Fecha", "Date")}
            <input
              className={fieldClass}
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </label>
        </div>
        {recordsLoading && (
          <p role="status">
            {translate("Cargando datos de administración...", "Loading administration data...")}
          </p>
        )}
        {recordsError && (
          <p role="alert" className="text-sm text-red-700">
            {recordsError}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full overflow-hidden rounded-[18px] border border-line bg-paper text-left text-sm shadow-sm">
            <thead className="bg-line-soft text-xs uppercase tracking-wide text-slate">
              <tr>
                {[
                  translate("Regalo", "Gift"),
                  translate("Invitado", "Guest"),
                  translate("Mensaje", "Message"),
                  translate("Importe", "Amount"),
                  translate("Estado", "Status"),
                  translate("Fecha", "Date"),
                ].map((title) => (
                  <th key={title} className="whitespace-nowrap p-3 font-semibold">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleRecords.map((record, index) => {
                return (
                  <tr
                    key={`${record.giftId}-${record.date}-${index}`}
                    className="border-t border-line transition-colors hover:bg-bone"
                  >
                    {[
                      record.giftName[language],
                      record.giverName,
                      record.message || translate("Sin mensaje", "No message"),
                      formatMoney(record.amount, language),
                      statuses[record.status],
                      record.date,
                    ].map((value, cellIndex) => (
                      <td key={cellIndex} className="max-w-64 break-words p-3 align-top">
                        {value}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visibleRecords.length === 0 && (
          <p className="mt-4 rounded-xl border border-dashed border-line px-5 py-8 text-center text-sm text-slate">
            {translate("No hay transacciones para mostrar.", "No transactions to display.")}
          </p>
        )}
      </section>
    </main>
  );
}
