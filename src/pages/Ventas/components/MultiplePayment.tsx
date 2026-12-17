

import {
  ArrowLeft,
  Plus,
  Trash2,
  CreditCard,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import type { PaymentMethod } from "../../../services/payment-methods.service";
import type { PaymentAllocation } from "../hooks/useSales";

interface Props {
  total: number;
  paymentMethods: PaymentMethod[];
  loading: boolean;

  allocations: PaymentAllocation[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (
    index: number,
    changes: Partial<PaymentAllocation>
  ) => void;

  allocatedTotal: number;
  remainingAmount: number;
  commission: number;
  totalToPay: number;
  isValid: boolean;

  onBack: () => void;
}

function money(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
}

function getCommission(
  method: PaymentMethod | undefined,
  amount: number
) {
  if (!method || amount <= 0) return 0;

  const value = Number(method.commissionValue);

  if (method.commissionType === "PERCENTAGE") {
return Math.round((amount * value / 100) * 100) / 100;
  }

  if (method.commissionType === "FIXED") {
    return value;
  }

  return 0;
}

export default function MultiplePayment({
  total,
  paymentMethods,
  loading,
  allocations,
  onAdd,
  onRemove,
  onUpdate,
  allocatedTotal,
  remainingAmount,
  commission,
  totalToPay,
  isValid,
  onBack,
}: Props) {
  return (
    <div className="w-full space-y-6">
      {/* ENCABEZADO */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100"
        >
          <ArrowLeft size={19} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Pago múltiple
          </h2>

          <p className="text-sm text-gray-500">
            Divide el pago entre varios métodos.
          </p>
        </div>
      </div>

      {/* TOTAL DE VENTA */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Importe de la venta
        </p>

        <p className="mt-1 text-3xl font-bold text-gray-900">
          {money(total)}
        </p>
      </div>

      {/* DISTRIBUCIÓN */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">
            Distribución del pago
          </h3>

          <span className="text-xs text-gray-500">
            {allocations.length} métodos
          </span>
        </div>

        <div className="space-y-4">
          {allocations.map((allocation, index) => {
            const method = paymentMethods.find(
              (item) => item.id === allocation.paymentMethodId
            );

            const availableMethods = paymentMethods.filter(
              (item) =>
                item.id === allocation.paymentMethodId ||
                !allocations.some(
                  (other, otherIndex) =>
                    otherIndex !== index &&
                    other.paymentMethodId === item.id
                )
            );

            const rowCommission = getCommission(
              method,
              allocation.baseAmount
            );

            return (
              <div
                key={index}
                className="rounded-xl border border-gray-200 p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard size={17} className="text-gray-500" />

                    <span className="text-sm font-semibold text-gray-800">
                      Método {index + 1}
                    </span>
                  </div>

                  {allocations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      className="text-gray-400 hover:text-red-500"
                      aria-label="Eliminar método"
                    >
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      Método de pago
                    </label>

                    <select
                      value={allocation.paymentMethodId ?? ""}
                      onChange={(event) =>
                        onUpdate(index, {
                          paymentMethodId: event.target.value
                            ? Number(event.target.value)
                            : null,
                        })
                      }
                      disabled={loading}
                      className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm outline-none focus:border-gray-500"
                    >
                      <option value="">
                        Seleccionar método
                      </option>

                      {availableMethods.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">
                      Importe asignado
                    </label>

                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                        S/
                      </span>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={allocation.baseAmount}
                        onChange={(event) =>
                          onUpdate(index, {
                            baseAmount: Math.max(
                              0,
                              Number(event.target.value) || 0
                            ),
                          })
                        }
                        className="h-11 w-full rounded-xl border border-gray-200 pl-10 pr-3 text-sm outline-none focus:border-gray-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">
                      Comisión de este método
                    </span>

                    <span className="font-medium text-gray-800">
                      {money(rowCommission)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onAdd}
          disabled={
            loading ||
            allocations.length >= paymentMethods.length
          }
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40"
        >
          <Plus size={17} />
          Agregar método de pago
        </button>
      </div>

      {/* VALIDACIÓN */}
      <div
        className={`rounded-xl border p-4 ${
          Math.abs(remainingAmount) < 0.01
            ? "border-green-200 bg-green-50"
            : "border-amber-200 bg-amber-50"
        }`}
      >
        <div className="flex items-center gap-2">
          {Math.abs(remainingAmount) < 0.01 ? (
            <CheckCircle2 size={18} className="text-green-600" />
          ) : (
            <AlertCircle size={18} className="text-amber-600" />
          )}

          <span className="text-sm font-semibold">
            {Math.abs(remainingAmount) < 0.01
              ? "Importe distribuido correctamente"
              : remainingAmount > 0
                ? "Falta distribuir"
                : "Has distribuido un importe mayor"}
          </span>
        </div>

        <div className="mt-3 flex justify-between text-sm">
          <span className="text-gray-600">
            Importe distribuido
          </span>

          <strong>{money(allocatedTotal)}</strong>
        </div>

        <div className="mt-1 flex justify-between text-sm">
          <span className="text-gray-600">
            {remainingAmount >= 0 ? "Pendiente" : "Excedente"}
          </span>

          <strong>
            {money(Math.abs(remainingAmount))}
          </strong>
        </div>
      </div>

      {/* RESUMEN FINAL */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 font-semibold text-gray-900">
          Resumen del pago
        </h3>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Servicios</span>
            <strong>{money(total)}</strong>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Comisiones</span>
            <strong>{money(commission)}</strong>
          </div>

          <div className="border-t border-dashed border-gray-200 pt-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold">
                Total a pagar
              </span>

              <span className="text-2xl font-bold">
                {money(totalToPay)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {!isValid && (
        <p className="text-center text-xs text-gray-500">
          Distribuye todo el importe y selecciona al menos dos métodos
          de pago diferentes.
        </p>
      )}
    </div>
  );
}
