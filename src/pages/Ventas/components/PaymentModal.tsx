

import { X, Wallet } from "lucide-react";

import { useSales } from "../hooks/useSales";

import PaymentModeSelector from "./PaymentModeSelector";
import SimplePayment from "./SimplePayment";
import MultiplePayment from "./MultiplePayment";

interface Props {
  sales: ReturnType<typeof useSales>;
}

export default function PaymentModal({ sales }: Props) {
  const isOpen =
    sales.showPaymentMode || sales.paymentMode !== null;

  if (!isOpen) return null;

  function closeModal() {
    sales.closePaymentMode();
  }

  const advanceCoversSale =
    sales.amountToPay === 0 && sales.advanceToUse > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* CABECERA */}
        <div className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">
              Procesar pago
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              Total de venta: S/ {sales.total.toFixed(2)}
            </p>
          </div>

          <button
            type="button"
            onClick={closeModal}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Cerrar modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* RESUMEN DEL ADELANTO */}
        {sales.advanceToUse > 0 && (
          <div className="mx-5 mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:mx-7">
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-neutral-600" />

              <span className="text-sm font-semibold text-neutral-800">
                Adelanto aplicado
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span className="text-neutral-500">
                Total de venta
              </span>

              <span>
                S/ {sales.total.toFixed(2)}
              </span>
            </div>

            <div className="mt-2 flex justify-between text-sm">
              <span className="text-neutral-500">
                Adelanto
              </span>

              <span className="font-medium text-green-700">
                - S/ {sales.advanceToUse.toFixed(2)}
              </span>
            </div>

            <div className="mt-3 flex justify-between border-t border-neutral-200 pt-3">
              <span className="font-semibold text-neutral-700">
                Pendiente de pago
              </span>

              <span className="text-lg font-bold text-neutral-900">
                S/ {sales.amountToPay.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        {/* CONTENIDO */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">

          {advanceCoversSale && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center">
              <Wallet
                size={30}
                className="mx-auto text-green-700"
              />

              <h3 className="mt-3 font-semibold text-green-800">
                Venta cubierta con el adelanto
              </h3>

              <p className="mt-2 text-sm text-green-700">
                No necesitas seleccionar otro método de pago.
                Puedes registrar la venta directamente.
              </p>
            </div>
          )}

          {sales.amountToPay > 0 && sales.showPaymentMode && (
            <PaymentModeSelector
              onSelect={sales.selectPaymentMode}
              onClose={closeModal}
            />
          )}

          {sales.amountToPay > 0 && sales.paymentMode === "SIMPLE" && (
            <SimplePayment
              total={sales.amountToPay}
              paymentMethods={sales.paymentMethods}
              loading={sales.loadingPaymentMethods}
              selectedMethodId={sales.simplePaymentMethodId}
              onSelectMethod={sales.selectSimplePaymentMethod}
              commission={sales.simpleCommission}
              totalToPay={sales.simpleTotal}
              onBack={sales.backToPaymentModes}
            />
          )}

          {sales.amountToPay > 0 && sales.paymentMode === "MULTIPLE" && (
            <MultiplePayment
              total={sales.amountToPay}
              paymentMethods={sales.paymentMethods}
              loading={sales.loadingPaymentMethods}
              allocations={sales.paymentAllocations}
              onAdd={sales.addPaymentAllocation}
              onRemove={sales.removePaymentAllocation}
              onUpdate={sales.updatePaymentAllocation}
              allocatedTotal={sales.allocatedTotal}
              remainingAmount={sales.remainingAmount}
              commission={sales.multipleCommission}
              totalToPay={sales.multipleTotal}
              isValid={sales.isMultiplePaymentValid}
              onBack={sales.backToPaymentModes}
            />
          )}
        </div>

        {/* PIE DEL MODAL */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-neutral-100 bg-neutral-50 px-5 py-3 sm:px-7">
          <span className="text-xs text-neutral-500">
            {advanceCoversSale
              ? "El adelanto cubre el importe completo."
              : "Los importes se calculan según tus métodos de pago."}
          </span>

          {(advanceCoversSale || sales.paymentMode !== null) && (
            <button
              type="button"
              onClick={sales.submitSale}
              disabled={
                sales.isSubmitting ||
                (!advanceCoversSale &&
                  sales.paymentMode === "SIMPLE" &&
                  !sales.simplePaymentMethodId) ||
                (!advanceCoversSale &&
                  sales.paymentMode === "MULTIPLE" &&
                  !sales.isMultiplePaymentValid)
              }
              className="rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sales.isSubmitting
                ? "Registrando..."
                : "Registrar venta"}
            </button>
          )}

          <button
            type="button"
            onClick={sales.clearSale}
            disabled={sales.isSubmitting}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
          >
            Cancelar venta
          </button>
        </div>
      </div>
    </div>
  );
}

