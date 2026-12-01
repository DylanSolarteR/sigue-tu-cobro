"use client";

import { toast } from "sonner";
import { FormSkeleton } from "@/components/dashboard/Skeleton";
import SelectField from "@/components/dashboard/SelectField";

import { useEffect, useEffectEvent, useState } from "react";
import {
  getBillingStatementDetails,
  saveBillingStatement,
} from "@/actions/billing-statement.api";
import { updateBillingStatementItem } from "@/actions/billing-statement.item.api";
import { DatePicker } from "@/components/DatePicker";
import MoneyInput from "@/components/dashboard/MoneyInput";
import type {
  billing_statement,
  billing_statement_item,
} from "@/types/billing-statement";
import {
  calendarDateToCivil,
  parseBillingDateForCalendar,
} from "@/lib/billing-date";

export default function UpdateBillingStatementForm({
  id,
  onSaved,
  onUpdated,
  onPdfInvalidated,
  onItemsRefreshing,
  onItemsRefreshed,
}: {
  id: string;
  onSaved?: () => void;
  onUpdated?: (account: billing_statement) => void;
  onPdfInvalidated?: () => void;
  onItemsRefreshing?: () => void;
  onItemsRefreshed?: () => void;
}) {
  const [account, setAccount] = useState<billing_statement | null>(null);
  const [items, setItems] = useState<billing_statement_item[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"pending" | "paid">("pending");
  const [date, setDate] = useState(new Date());
  const [extraInfo, setExtraInfo] = useState("");
  const [showItemAmount, setShowItemAmount] = useState(true);
  const [message, setMessage] = useState("");

  const notifyLoaded = useEffectEvent((loadedAccount: billing_statement) => {
    onUpdated?.(loadedAccount);
    onItemsRefreshed?.();
  });
  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await getBillingStatementDetails(id);
      if (!active) return;
      if (!result.success || !result.data) {
        setMessage(result.message);
        if (result.success) toast.success(result.message);
        else toast.error(result.message);
        setLoading(false);
        return;
      }
      const { account: loadedAccount, items: loadedItems } = result.data;
      const parsedDate = parseBillingDateForCalendar(loadedAccount.payDate);
      if (!parsedDate.ok) {
        setMessage("La fecha guardada no es válida.");
        setLoading(false);
        return;
      }
      setAccount(loadedAccount);
      setItems(loadedItems);
      notifyLoaded(loadedAccount);
      setStatus(loadedAccount.status === "paid" ? "paid" : "pending");
      setDate(parsedDate.value);
      setExtraInfo(loadedAccount.extraInfo);
      setShowItemAmount(Boolean(loadedAccount.showItemAmount));
      setLoading(false);
    })().catch(() => {
      if (active) {
        setMessage("No se pudo cargar la cuenta. Intenta de nuevo.");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [id]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const civilDate = calendarDateToCivil(date);
    if (!civilDate.ok) {
      setMessage("Selecciona una fecha válida.");
      return;
    }
    setSaving(true);
    try {
      const result = await saveBillingStatement({
        id,
        ...(status !== account?.status ? { status } : {}),
        extraInfo,
        payDate: civilDate.value,
        showItemAmount,
      });
      setMessage(result.message);
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
      if (result.success && account) {
        const fresh = await getBillingStatementDetails(id).catch(() => null);
        if (fresh?.success && fresh.data) {
          setAccount(fresh.data.account);
          onUpdated?.(fresh.data.account);
        }
        onPdfInvalidated?.();
        onSaved?.();
      }
    } catch {
      setMessage("No se pudo guardar. Intenta de nuevo.");
      toast.error("No se pudo guardar. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  }
  async function editItem(itemId: string, desc: string, amount: number) {
    const result = await updateBillingStatementItem(itemId, desc, amount);
    setMessage(result.message);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
    if (result.success) {
      onItemsRefreshing?.();
      const details = await getBillingStatementDetails(id);
      if (details.success && details.data) {
        setAccount(details.data.account);
        onUpdated?.(details.data.account);
        setItems(details.data.items);
        onItemsRefreshed?.();
      } else {
        setMessage("Ítem actualizado, pero no se pudieron recargar los datos.");
      }
    }
  }
  if (loading) return <FormSkeleton label="Cargando cuenta" />;
  if (!account) return <p role="alert">{message || "La cuenta no existe."}</p>;

  return (
    <div className="w-full space-y-6">
      <h2 className="w-full text-xl font-semibold">
        Información de la cuenta de cobro
      </h2>
      {message && <p role="status">{message}</p>}
      <div className="gap-stc-group flex w-full min-w-0 flex-col">
        <section className="flex w-full flex-col gap-2">
          <h3 className="w-full text-lg font-semibold">Ítems de la cuenta</h3>
          {account.status === "paid" && (
            <p className="text-stc-label">
              Para editar los ítems, cambia la cuenta a pendiente y guarda el
              cambio.
            </p>
          )}
          {items.length ? (
            items.map((item) => (
              <ItemEditor
                key={item.id}
                item={item}
                disabled={account.status === "paid"}
                onSave={editItem}
              />
            ))
          ) : (
            <p>No hay ítems en esta cuenta.</p>
          )}
        </section>
        <form
          onSubmit={(event) => void save(event)}
          className="gap-stc-group border-stc-border flex w-full flex-col rounded-2xl border p-4 sm:p-6"
        >
          <div className="flex w-full flex-col gap-2">
            <label htmlFor="statement-status" className="font-medium">
              Estado
            </label>
            <SelectField
              id="statement-status"
              value={status}
              onChange={(value) =>
                setStatus(value === "paid" ? "paid" : "pending")
              }
              options={[
                { value: "pending", label: "Pendiente" },
                { value: "paid", label: "Pagada" },
              ]}
            />
          </div>
          <p>Valor total: ${(account.amount ?? 0).toLocaleString("es-CO")}</p>
          <DatePicker date={date} setDate={setDate} />
          <div className="flex items-center gap-2">
            <input
              id="show-item-amount"
              type="checkbox"
              className="checkbox checkbox-primary rounded-md"
              checked={showItemAmount}
              onChange={(event) => setShowItemAmount(event.target.checked)}
            />
            <label htmlFor="show-item-amount" className="text-stc-label">
              Mostrar valor de los ítems en el PDF
            </label>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="extra-info" className="font-medium">
              Información adicional
            </label>
            <textarea
              className="textarea border-stc-border bg-stc-field hover:border-stc-focus focus-visible:border-stc-focus min-h-24 w-full rounded-2xl border outline-0"
              id="extra-info"
              value={extraInfo}
              onChange={(event) => setExtraInfo(event.target.value)}
              maxLength={2000}
            />
          </div>
          <button
            className="btn btn-primary min-h-12 w-full rounded-xl sm:w-auto"
            disabled={saving}
            type="submit"
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      </div>
    </div>
  );
}

function ItemEditor({
  item,
  disabled,
  onSave,
}: {
  item: billing_statement_item;
  disabled: boolean;
  onSave: (id: string, desc: string, amount: number) => Promise<void>;
}) {
  const [description, setDescription] = useState(item.desc);
  const [amount, setAmount] = useState(String(item.amount));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(amount);
    if (
      !item.id ||
      !description.trim() ||
      !Number.isSafeInteger(value) ||
      value <= 0 ||
      value > 2147483647
    ) {
      setMessage("Ingrese una descripción y un valor entero mayor que cero.");
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      await onSave(item.id, description, value);
    } catch {
      setMessage("No se pudo guardar el ítem. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <form
      onSubmit={(event) => void save(event)}
      className="border-stc-border grid w-full gap-3 rounded-2xl border p-4 sm:grid-cols-2"
    >
      <div className="space-y-2">
        <label className="font-medium" htmlFor={`desc-${item.id}`}>
          Descripción del ítem
        </label>
        <input
          className="input border-stc-border bg-stc-field hover:border-stc-focus focus-visible:border-stc-focus min-h-12 w-full rounded-2xl border text-base outline-0"
          id={`desc-${item.id}`}
          value={description}
          disabled={disabled || saving}
          maxLength={150}
          required
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <label className="font-medium" htmlFor={`amount-${item.id}`}>
          Valor del ítem
        </label>
        <MoneyInput
          id={`amount-${item.id}`}
          value={amount}
          disabled={disabled || saving}
          required
          onChange={setAmount}
        />
      </div>
      {message && <p role="alert">{message}</p>}
      <button
        className="btn btn-primary btn-sm w-full rounded-xl border sm:w-fit"
        type="submit"
        disabled={
          disabled ||
          saving ||
          (description === item.desc && amount === String(item.amount))
        }
      >
        Guardar ítem
      </button>
    </form>
  );
}
