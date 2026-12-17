import { useState } from "react";
import {
  Plus,
  Wallet,
  X,
  ArrowDownLeft,
  ArrowUpRight,
} from "lucide-react";

import type { Client } from "../../../services/clients.service";
import { useClientAdvances } from "../hooks/useClientAdvances";

interface Props {
  client: Client | null;
  onClose: () => void;
}

const money = (value: string | number) =>
  Number(value).toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN",
  });

const movementLabels: Record<string, string> = {
  DEPOSIT: "Adelanto recibido",
  USAGE: "Utilizado en venta",
  REFUND: "Devolución",
  ADJUSTMENT: "Ajuste",
};

export default function ClientAdvanceModal({ client, onClose }: Props) {
  const {
    account,
    methods,
    loading,
    saving,
    error,
    deposit,
  } = useClientAdvances(client?.id ?? null);

  const [showDeposit, setShowDeposit] = useState(false);
  const [amount, setAmount] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [description, setDescription] = useState("");

  if (!client) return null;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0 || !paymentMethodId) return;

    const success = await deposit({
      amount: Math.round(value * 100) / 100,
      paymentMethodId: Number(paymentMethodId),
      description: description.trim() || undefined,
    });

    if (success) {
      setAmount("");
      setPaymentMethodId("");
      setDescription("");
      setShowDeposit(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl">

        {/* ENCABEZADO */}
        <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Cuenta de adelantos
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              {client.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Cerrar"
          >
            <X size={19} />
          </button>
        </header>

        <div className="space-y-5 overflow-y-auto p-5">

          {/* SALDO */}
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
                <Wallet size={16} />
                Saldo disponible
              </div>

              <span className="rounded-md bg-white px-2 py-1 text-[10px] font-medium text-neutral-500 ring-1 ring-neutral-200">
                CUENTA
              </span>
            </div>

            <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
              {loading && !account ? "Cargando..." : money(account?.balance ?? 0)}
            </p>

            <button
              type="button"
              onClick={() => setShowDeposit((current) => !current)}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-neutral-700"
            >
              <Plus size={15} />
              {showDeposit ? "Cancelar registro" : "Agregar adelanto"}
            </button>
          </div>

          {/* FORMULARIO */}
          {showDeposit && (
            <form
              onSubmit={submit}
              className="space-y-3 rounded-xl border border-neutral-200 p-4"
            >
              <div className="mb-1">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Nuevo adelanto
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Registra el importe recibido de esta clienta.
                </p>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">
                  Importe (S/)
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">
                  Método de pago
                </span>
                <select
                  required
                  value={paymentMethodId}
                  onChange={(e) => setPaymentMethodId(e.target.value)}
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100"
                >
                  <option value="">Seleccionar método</option>
                  {methods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-700">
                  Descripción <span className="font-normal text-neutral-400">(opcional)</span>
                </span>
                <input
                  maxLength={250}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej. Adelanto para próxima cita"
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100"
                />
              </label>

              {methods.length === 0 && !loading && (
                <p className="rounded-lg bg-amber-50 p-2.5 text-xs text-amber-700">
                  No hay métodos de pago activos registrados.
                </p>
              )}

              <button
                type="submit"
                disabled={saving || !methods.length}
                className="w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Registrando..." : "Registrar adelanto"}
              </button>
            </form>
          )}

          {/* HISTORIAL */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-neutral-900">
                  Historial de movimientos
                </h3>
                <p className="mt-0.5 text-xs text-neutral-500">
                  Registro de adelantos y consumos.
                </p>
              </div>

              {loading && account && (
                <span className="text-[11px] text-neutral-400">
                  Actualizando...
                </span>
              )}
            </div>

            {loading && !account && (
              <p className="py-6 text-center text-xs text-neutral-400">
                Cargando movimientos...
              </p>
            )}

            {!loading && !account?.movements.length && (
              <div className="rounded-xl border border-dashed border-neutral-200 px-4 py-7 text-center">
                <Wallet className="mx-auto mb-2 text-neutral-300" size={23} />
                <p className="text-xs font-medium text-neutral-600">
                  Sin movimientos todavía
                </p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  Aquí aparecerán los adelantos y consumos de esta clienta.
                </p>
              </div>
            )}

            <div className="space-y-1">
              {account?.movements.map((movement) => {
                const positive = ["DEPOSIT", "REFUND"].includes(movement.type);
                const Icon = positive ? ArrowDownLeft : ArrowUpRight;

                return (
                  <div
                    key={movement.id}
                    className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-3 transition hover:bg-neutral-50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`rounded-lg p-2 ${
                          positive
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-neutral-100 text-neutral-500"
                        }`}
                      >
                        <Icon size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-neutral-800">
                          {movementLabels[movement.type] ?? movement.type}
                        </p>

                        <p className="mt-0.5 text-[10px] text-neutral-400">
                          {new Date(movement.createdAt).toLocaleString("es-PE")}
                        </p>

                        <p className="text-[10px] text-neutral-400">
                          {movement.paymentMethod?.name ?? "Sin método"}
                        </p>

                        {movement.description && (
                          <p className="truncate text-[10px] text-neutral-400">
                            {movement.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`text-xs font-semibold tabular-nums ${
                          positive ? "text-emerald-600" : "text-neutral-800"
                        }`}
                      >
                        {positive ? "+" : "−"}{money(movement.amount)}
                      </p>

                      <p className="mt-1 text-[10px] text-neutral-400">
                        Saldo: {money(movement.balanceAfter)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
