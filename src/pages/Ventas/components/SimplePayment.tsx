

import {
  ArrowLeft,
  Banknote,
  Check,
  CreditCard,
  Smartphone,
} from "lucide-react";

import type {
  PaymentMethod,
} from "../../../services/payment-methods.service";

interface Props {
  total: number;
  paymentMethods: PaymentMethod[];
  loading: boolean;

  selectedMethodId: number | null;
  onSelectMethod: (id: number | null) => void;

  commission: number;
  totalToPay: number;

  onBack: () => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(amount);
}

function getCommissionLabel(method: PaymentMethod) {
  const value = Number(method.commissionValue);

  if (method.commissionType === "PERCENTAGE") {
    return `${value}% de comisión`;
  }

  if (method.commissionType === "FIXED") {
    return `${formatCurrency(value)} de comisión`;
  }

  return "Sin comisión";
}

function getPaymentIcon(name: string) {
  const normalized = name.toLowerCase();

  if (
    normalized.includes("efectivo") ||
    normalized.includes("cash")
  ) {
    return Banknote;
  }

  if (
    normalized.includes("yape") ||
    normalized.includes("plin") ||
    normalized.includes("billetera")
  ) {
    return Smartphone;
  }

  return CreditCard;
}

export default function SimplePayment({
  total,
  paymentMethods,
  loading,
  selectedMethodId,
  onSelectMethod,
  commission,
  totalToPay,
  onBack,
}: Props) {
  const selectedMethod = paymentMethods.find(
    (method) => method.id === selectedMethodId
  );

  return (
    <div className="w-full space-y-6">
      {/* ENCABEZADO */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-100"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Pago simple
          </h2>
          <p className="text-sm text-gray-500">
            Selecciona un método de pago.
          </p>
        </div>
      </div>

      {/* TOTAL DE VENTA */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Importe de la venta
        </p>

        <p className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
          {formatCurrency(total)}
        </p>
      </div>

      {/* MÉTODOS DE PAGO */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-gray-800">
          Método de pago
        </h3>

        {loading ? (
          <div className="rounded-xl border border-gray-200 p-5 text-center text-sm text-gray-500">
            Cargando métodos de pago...
          </div>
        ) : paymentMethods.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            No tienes métodos de pago activos registrados.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {paymentMethods.map((method) => {
              const Icon = getPaymentIcon(method.name);
              const selected = selectedMethodId === method.id;

              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => onSelectMethod(method.id)}
                  className={`relative flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900"
                      : "border-gray-200 bg-white hover:border-gray-400"
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-700">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">
                      {method.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {getCommissionLabel(method)}
                    </p>
                  </div>

                  {selected && (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
                      <Check size={14} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* RESUMEN DEL PAGO */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 font-semibold text-gray-900">
          Resumen del pago
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Servicios
            </span>

            <span className="font-medium text-gray-900">
              {formatCurrency(total)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Método seleccionado
            </span>

            <span className="font-medium text-gray-900">
              {selectedMethod?.name ?? "Sin seleccionar"}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Comisión
            </span>

            <span className="font-medium text-gray-900">
              {formatCurrency(commission)}
            </span>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-gray-900">
                Total a pagar
              </span>

              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(totalToPay)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {!selectedMethod && (
        <p className="text-center text-sm text-gray-500">
          Selecciona un método de pago para continuar.
        </p>
      )}
    </div>
  );
}
