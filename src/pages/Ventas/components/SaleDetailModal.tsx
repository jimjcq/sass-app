

import {
  X,
  LoaderCircle,
  MessageCircle,
  FileText,
  CheckCircle2,
  Ban,
  AlertTriangle,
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
  onCancel: (reason: string) => Promise<InvoiceDetail>;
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
  onCancel,
}: Props) {
  // PDF
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // WHATSAPP
  const [whatsappLoading, setWhatsappLoading] = useState(false);
  const [whatsappError, setWhatsappError] = useState<string | null>(null);
  const [whatsappSuccess, setWhatsappSuccess] = useState(false);

  // ANULACIÓN
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const advanceAmount = invoice
    ? Number(invoice.advanceAmount ?? 0)
    : 0;

  const receivedToday = invoice
    ? invoice.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0,
      )
    : 0;

  if (!loading && !invoice) return null;

  // ==========================================
  // VER PDF
  // ==========================================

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

  // ==========================================
  // ENVIAR POR WHATSAPP
  // ==========================================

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

  // ==========================================
  // ANULAR BOLETA
  // ==========================================

  const handleCancelInvoice = async () => {
    if (!invoice || cancelLoading || !invoice.isActive) return;

    const reason = cancelReason.trim();

    if (!reason) {
      setCancelError("Debes escribir el motivo de la anulación.");
      return;
    }

    if (reason.length > 500) {
      setCancelError("El motivo no puede superar los 500 caracteres.");
      return;
    }

    setCancelLoading(true);
    setCancelError(null);

    try {
      await onCancel(reason);

      setShowCancelForm(false);
      setCancelReason("");
    } catch (error) {
      setCancelError(
        error instanceof Error
          ? error.message
          : "No se pudo anular la boleta.",
      );
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !cancelLoading
        ) {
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
            disabled={cancelLoading}
            className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100 disabled:opacity-50"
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
                <div className="rounded-xl border border-red-100 bg-red-50 p-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                    <Ban size={17} />
                    Boleta anulada
                  </div>

                  {invoice.cancelledAt && (
                    <p className="mt-1 text-xs text-red-600">
                      Fecha: {formatDate(invoice.cancelledAt)}
                    </p>
                  )}

                  {invoice.cancelledReason && (
                    <p className="mt-2 text-sm text-red-700">
                      Motivo: {invoice.cancelledReason}
                    </p>
                  )}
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

              {/* ANULAR BOLETA */}
              {invoice.isActive && (
                <div className="border-t border-neutral-100 pt-4">

                  {!showCancelForm ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCancelError(null);
                        setShowCancelForm(true);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      <Ban size={18} />
                      Anular boleta
                    </button>
                  ) : (
                    <div className="space-y-3 rounded-xl border border-red-100 bg-red-50/50 p-4">

                      <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                        <AlertTriangle size={18} />
                        Confirmar anulación
                      </div>

                      <p className="text-xs leading-relaxed text-neutral-600">
                        Esta acción anulará la venta y devolverá al saldo
                        de la clienta el adelanto utilizado, si corresponde.
                        Los pagos registrados permanecerán en el historial.
                      </p>

                      <div>
                        <label
                          htmlFor="cancel-reason"
                          className="mb-2 block text-xs font-semibold text-neutral-700"
                        >
                          Motivo de anulación
                        </label>

                        <textarea
                          id="cancel-reason"
                          value={cancelReason}
                          onChange={(event) => {
                            setCancelReason(event.target.value);
                            setCancelError(null);
                          }}
                          maxLength={500}
                          rows={3}
                          disabled={cancelLoading}
                          placeholder="Ej. Venta registrada por error..."
                          className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:border-red-300 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
                        />

                        <p className="mt-1 text-right text-[11px] text-neutral-400">
                          {cancelReason.length}/500
                        </p>
                      </div>

                      {cancelError && (
                        <p className="text-xs font-medium text-red-600">
                          {cancelError}
                        </p>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowCancelForm(false);
                            setCancelReason("");
                            setCancelError(null);
                          }}
                          disabled={cancelLoading}
                          className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50"
                        >
                          Volver
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelInvoice}
                          disabled={
                            cancelLoading ||
                            !cancelReason.trim()
                          }
                          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {cancelLoading ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Ban size={16} />
                          )}

                          {cancelLoading
                            ? "Anulando..."
                            : "Confirmar anulación"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

