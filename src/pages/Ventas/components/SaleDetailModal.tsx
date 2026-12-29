

import {
  X,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";

import type { InvoiceDetail } from "../../../services/invoices.service";

interface Props {
  invoice: InvoiceDetail | null;
  loading: boolean;
  onClose: () => void;
}

function money(value: string | number) {
  return Number(value).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SaleDetailModal({
  invoice,
  loading,
  onClose,
}: Props) {
  const advanceAmount = invoice
    ? Number(
        (invoice as InvoiceDetail & {
          advanceAmount?: string | number;
        }).advanceAmount ?? 0
      )
    : 0;

  const receivedToday = invoice
    ? invoice.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      )
    : 0;

  if (!loading && !invoice) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">

        {/* ENCABEZADO */}
        <header className="flex items-center justify-between border-b border-neutral-100 p-5">
          <div>
            <h2 className="font-bold text-neutral-900">
              Detalle de venta
            </h2>

            {invoice && (
              <p className="mt-1 text-xs text-neutral-400">
                Boleta #{invoice.id}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </button>
        </header>

        {/* CONTENIDO */}
        <div className="overflow-y-auto p-5">
          {loading || !invoice ? (
            <div className="flex justify-center py-12">
              <LoaderCircle
                className="animate-spin text-neutral-400"
                size={24}
              />
            </div>
          ) : (
            <div className="space-y-5">

              {/* CLIENTA */}
              <div>
                <p className="text-xs text-neutral-400">
                  Clienta
                </p>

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

              {/* ESTADO */}
              {!invoice.isActive && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                  Boleta anulada
                  {invoice.cancelledReason
                    ? `: ${invoice.cancelledReason}`
                    : ""}
                </div>
              )}

              {/* SERVICIOS */}
              <div>
                <h3 className="mb-3 text-sm font-semibold">
                  Servicios
                </h3>

                <div className="space-y-3">
                  {invoice.details.map((detail) => (
                    <div
                      key={detail.id}
                      className="flex justify-between gap-3"
                    >
                      <div className="min-w-0">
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

                      <p className="shrink-0 text-sm font-medium">
                        S/ {money(detail.subtotal)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* PAGOS */}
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
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-800">
                          {payment.paymentMethod.name}
                        </p>

                        <p className="text-xs text-neutral-400">
                          Base: S/ {money(payment.baseAmount)}
                          {Number(payment.commissionAmount) > 0 &&
                            ` · Comisión: S/ ${money(payment.commissionAmount)}`}
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-medium">
                        S/ {money(payment.amount)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* TOTALES */}
              <div className="space-y-2 rounded-xl bg-neutral-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">
                    Servicios
                  </span>
                  <span>S/ {money(invoice.total)}</span>
                </div>

                {advanceAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">
                      Adelanto utilizado
                    </span>
                    <span className="font-medium text-neutral-900">
                      - S/ {money(advanceAmount)}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-neutral-500">
                    Comisiones
                  </span>
                  <span>
                    S/ {money(invoice.commissionTotal)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-neutral-200 pt-3">
                  <span className="font-semibold">
                    Total cubierto
                  </span>
                  <span className="text-xl font-bold text-neutral-900">
                    S/ {money(invoice.totalToPay)}
                  </span>
                </div>

                {advanceAmount > 0 && (
                  <div className="flex justify-between pt-1 text-sm">
                    <span className="text-neutral-500">
                      Dinero recibido hoy
                    </span>
                    <span className="font-semibold text-neutral-900">
                      S/ {money(receivedToday)}
                    </span>
                  </div>
                )}
              </div>

              {/* ENVIAR COMPROBANTE */}
              <button
                type="button"
                disabled
                title="Disponible próximamente"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white opacity-60"
              >
                <MessageCircle size={18} />
                Enviar comprobante por WhatsApp
              </button>

              <p className="text-center text-xs text-neutral-400">
                El envío de comprobantes estará disponible próximamente.
              </p>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
