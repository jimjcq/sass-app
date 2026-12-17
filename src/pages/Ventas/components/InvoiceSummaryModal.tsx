import { LoaderCircle, X } from "lucide-react";
import { useSales } from "../hooks/useSales";

interface Props {
  sales: ReturnType<typeof useSales>;
}

function money(value: string | number) {
  return Number(value).toFixed(2);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("es-PE", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function InvoiceSummaryModal({ sales }: Props) {
  const invoice = sales.selectedInvoice;

  if (!sales.loadingInvoiceDetail && !invoice) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          sales.closeInvoiceDetail();
        }
      }}
    >
      <div className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-100 p-5">
          <div>
            <h2 className="font-bold text-neutral-900">
              Resumen de boleta
            </h2>
            {invoice && (
              <p className="mt-1 text-xs text-neutral-400">
                Boleta #{invoice.id}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={sales.closeInvoiceDetail}
            className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100"
            aria-label="Cerrar resumen"
          >
            <X size={20} />
          </button>
        </header>

        <div className="overflow-y-auto overscroll-contain p-5">
          {sales.loadingInvoiceDetail || !invoice ? (
            <div className="flex justify-center py-12">
              <LoaderCircle className="animate-spin text-neutral-400" />
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs text-neutral-400">Clienta</p>
                <p className="mt-1 font-semibold text-neutral-900">
                  {invoice.client.name}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  {formatDate(invoice.createdAt)}
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Atendido por: {invoice.user.name}
                </p>
              </div>

              {!invoice.isActive && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  Boleta anulada
                  {invoice.cancelledReason
                    ? `: ${invoice.cancelledReason}`
                    : ""}
                </div>
              )}

              <div>
                <h3 className="mb-3 text-sm font-semibold">Servicios</h3>
                <div className="space-y-3">
                  {invoice.details.map((detail) => (
                    <div
                      key={detail.id}
                      className="flex justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-neutral-800">
                          {detail.service.name}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {detail.quantity} × S/ {money(detail.price)}
                        </p>
                        {Number(detail.discount) > 0 && (
                          <p className="text-xs text-green-600">
                            Descuento: S/ {money(detail.discount)}
                          </p>
                        )}
                      </div>
                      <p className="text-sm font-medium">
                        S/ {money(detail.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-4">
                <h3 className="mb-3 text-sm font-semibold">
                  Métodos de pago
                </h3>
                <div className="space-y-3">
                  {invoice.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-neutral-800">
                          {payment.paymentMethod.name}
                        </p>
                        <p className="text-xs text-neutral-400">
                          Base: S/ {money(payment.baseAmount)}
                          {Number(payment.commissionAmount) > 0 &&
                            ` · Comisión: S/ ${money(payment.commissionAmount)}`}
                        </p>
                      </div>
                      <p className="text-sm font-medium">
                        S/ {money(payment.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl bg-neutral-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Servicios</span>
                  <span>S/ {money(invoice.total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">Comisiones</span>
                  <span>S/ {money(invoice.commissionTotal)}</span>
                </div>
                <div className="flex justify-between border-t border-neutral-200 pt-3">
                  <span className="font-semibold">Total cobrado</span>
                  <span className="text-xl font-bold text-neutral-900">
                    S/ {money(invoice.totalToPay)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
