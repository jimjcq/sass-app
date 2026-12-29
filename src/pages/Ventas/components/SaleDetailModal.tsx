

import {
  X,
  LoaderCircle,
  MessageCircle,
  FileText,
  CheckCircle2,
} from "lucide-react";

import { useState } from "react";

import type { InvoiceDetail } from "../../../services/invoices.service";

import {
  getInvoicePdf,
  sendInvoiceWhatsApp,
} from "../../../services/invoices.service";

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
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [whatsappSuccess, setWhatsappSuccess] = useState(false);

  const advanceAmount = invoice
    ? Number(
        (invoice as InvoiceDetail & {
          advanceAmount?: string | number;
        }).advanceAmount ?? 0,
      )
    : 0;

  const receivedToday = invoice
    ? invoice.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0,
      )
    : 0;

  if (!loading && !invoice) return null;

  const handleViewPdf = async () => {
    if (!invoice || pdfLoading) return;

    setPdfLoading(true);
    setPdfError(null);

    let objectUrl: string | null = null;

    try {
      const blob = await getInvoicePdf(invoice.id);

      objectUrl = URL.createObjectURL(blob);

      const newWindow = window.open(objectUrl, "_blank");

      if (!newWindow) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;

        setPdfError(
          "El navegador bloqueó la ventana. Permite las ventanas emergentes e inténtalo nuevamente.",
        );

        return;
      }

      const urlToRevoke = objectUrl;

      window.setTimeout(() => {
        URL.revokeObjectURL(urlToRevoke);
      }, 60_000);
    } catch (error) {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }

      setPdfError(
        error instanceof Error
          ? error.message
          : "No se pudo abrir el PDF.",
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSendWhatsApp = async () => {
    if (!invoice || whatsappLoading || !invoice.isActive) return;

    setWhatsappLoading(true);
    setWhatsappError(null);
    setWhatsappSuccess(false);

    try {
      await sendInvoiceWhatsApp(invoice.id);

      setWhatsappSuccess(true);
    } catch (error) {
      setWhatsappError(
        error instanceof Error
          ? error.message
          : "No se pudo enviar la nota de venta por WhatsApp.",
      );
    } finally {
      setWhatsappLoading(false);
    }
  };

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

              {/* VER PDF */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleViewPdf}
                  disabled={pdfLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {pdfLoading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <FileText size={18} />
                  )}

                  {pdfLoading ? "Generando PDF..." : "Ver PDF"}
                </button>

                {pdfError && (
                  <p className="text-center text-xs text-red-600">
                    {pdfError}
                  </p>
                )}
              </div>

              {/* WHATSAPP */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  disabled={
                    whatsappLoading ||
                    !invoice.isActive ||
                    whatsappSuccess
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {whatsappLoading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : whatsappSuccess ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <MessageCircle size={18} />
                  )}

                  {whatsappLoading
                    ? "Enviando comprobante..."
                    : whatsappSuccess
                      ? "Comprobante enviado"
                      : "Enviar comprobante por WhatsApp"}
                </button>

                {whatsappError && (
                  <p className="text-center text-xs text-red-600">
                    {whatsappError}
                  </p>
                )}

                {whatsappSuccess && (
                  <p className="text-center text-xs text-green-600">
                    Nota de venta enviada correctamente.
                  </p>
                )}

                {!whatsappSuccess && !whatsappError && (
                  <p className="text-center text-xs text-neutral-400">
                    Disponible cuando la clienta haya escrito dentro de las últimas 24 horas.
                  </p>
                )}
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

