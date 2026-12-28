

import { UserRound, RefreshCw, WalletCards } from "lucide-react";
import type { Client } from "../../../../services/clients.service";

interface PaymentMethod {
  id: number;
  name: string;
  isActive: boolean;
}

interface Props {
  client: Client;
  onChange: () => void;

  advanceAmount: string;
  onAdvanceAmountChange: (value: string) => void;

  paymentMethodId: string;
  onPaymentMethodChange: (value: string) => void;

  paymentMethods: PaymentMethod[];
}

export default function AppointmentClientCard({
  client,
  onChange,
  advanceAmount,
  onAdvanceAmountChange,
  paymentMethodId,
  onPaymentMethodChange,
  paymentMethods,
}: Props) {
  const username =
    typeof client.username === "string"
      ? client.username.replace(/^@/, "")
      : null;

  const hasAdvance =
    advanceAmount.trim() !== "" && Number(advanceAmount) > 0;

  const activePaymentMethods = paymentMethods.filter(
    (method) => method.isActive
  );

  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">
        Clienta
      </h3>

      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-neutral-600">
              <UserRound size={20} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neutral-900">
                {client.name}
              </p>

              <div className="mt-1 space-y-1">
                {client.phone && (
                  <p className="truncate text-xs text-neutral-500">
                    {client.phone}
                  </p>
                )}

                {username && (
                  <p className="truncate text-xs text-neutral-500">
                    @{username}
                  </p>
                )}

                {!client.phone && !username && (
                  <p className="text-xs text-neutral-500">
                    Sin datos de contacto registrados
                  </p>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onChange}
            className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:text-neutral-950"
          >
            <RefreshCw size={14} />
            Cambiar
          </button>
        </div>

        {/* Adelanto */}
        <div className="mt-4 border-t border-neutral-200 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <WalletCards size={17} className="text-neutral-500" />

            <span className="text-sm font-semibold text-neutral-800">
              Adelanto de la cita
            </span>

            <span className="ml-auto text-xs text-neutral-400">
              Opcional
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Monto */}
            <div className="min-w-0">
              <label
                htmlFor="appointment-advance"
                className="mb-1.5 block text-xs font-medium text-neutral-500"
              >
                Monto (S/)
              </label>

              <div className="flex h-11 items-center rounded-xl border border-neutral-200 bg-white px-3 transition-colors focus-within:border-neutral-400">
                <input
                  id="appointment-advance"
                  type="number"
                  min="0"
                  step="0.01"
                  value={advanceAmount}
                  onChange={(event) =>
                    onAdvanceAmountChange(event.target.value)
                  }
                  placeholder="0.00"
                  className="h-full w-full min-w-0 bg-transparent text-sm font-medium text-neutral-900 outline-none"
                />
              </div>
            </div>

            {/* Medio de pago */}
            <div className="min-w-0">
              <label
                htmlFor="appointment-payment-method"
                className="mb-1.5 block text-xs font-medium text-neutral-500"
              >
                Medio de pago
              </label>

              <select
                id="appointment-payment-method"
                value={paymentMethodId}
                onChange={(event) =>
                  onPaymentMethodChange(event.target.value)
                }
                disabled={!hasAdvance}
                className="h-11 w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-2 text-sm text-neutral-800 outline-none transition-colors focus:border-neutral-400 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400"
              >
                <option value="">Seleccionar</option>

                {activePaymentMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="mt-2 text-xs text-neutral-400">
            Ingresa el monto y selecciona cómo pagará la clienta.
          </p>
        </div>
      </div>
    </section>
  );
}

