

import { useEffect, useRef } from "react";
import {
  ReceiptText,
  ChevronRight,
  LoaderCircle,
  X,
  CalendarDays,
} from "lucide-react";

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

export default function InvoiceHistory({ sales }: Props) {
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // SCROLL INFINITO
  useEffect(() => {
    const element = observerTarget.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          sales.hasMoreInvoices &&
          !sales.loadingInvoices
        ) {
          sales.loadMoreInvoices();
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [sales.hasMoreInvoices, sales.loadingInvoices]);

  const invoice = sales.selectedInvoice;

  // El adelanto llega desde getInvoiceById().
  // Se mantiene opcional para compatibilidad con boletas antiguas.
  const advanceAmount = invoice
    ? Number(
        (invoice as typeof invoice & {
          advanceAmount?: string | number;
        }).advanceAmount ?? 0
      )
    : 0;

  // Dinero recibido mediante los métodos de pago de esta venta.
  // El adelanto se muestra por separado porque fue recibido anteriormente.
  const receivedToday = invoice
    ? invoice.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0,
      )
    : 0;

  return (
    <>
      <section className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ReceiptText size={20} />
              <h2 className="font-semibold text-neutral-900">
                Historial de boletas
              </h2>
            </div>

            <p className="mt-1 text-sm text-neutral-500">
              Consulta las ventas registradas.
            </p>
          </div>
        </div>

        {sales.invoices.length === 0 && sales.loadingInvoices ? (
          <div className="flex justify-center py-10">
            <LoaderCircle className="animate-spin text-neutral-400" />
          </div>
        ) : sales.invoices.length === 0 ? (
          <div className="py-10 text-center">
            <ReceiptText
              size={32}
              className="mx-auto text-neutral-300"
            />
            <p className="mt-3 text-sm text-neutral-500">
              Todavía no hay boletas registradas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {sales.invoices.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => sales.openInvoiceDetail(item.id)}
                className="flex w-full items-center justify-between gap-3 py-4 text-left transition hover:bg-neutral-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-neutral-900">
                      Boleta #{item.id}
                    </span>
                  </div>

                  <p className="mt-1 truncate text-sm text-neutral-700">
                    {item.client.name}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                    <CalendarDays size={13} />
                    <span>{formatDate(item.createdAt)}</span>
                    <span>·</span>
                    <span>{item.user.name}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <div className="text-right">
                    <p className="font-semibold text-neutral-900">
                      S/ {money(item.totalToPay)}
                    </p>
                    <p className="text-xs text-neutral-400">
                      Total cobrado
                    </p>
                  </div>

                  <ChevronRight
                    size={18}
                    className="text-neutral-400"
                  />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* ELEMENTO OBSERVADO */}
        <div ref={observerTarget} className="h-2" />

        {sales.loadingInvoices && sales.invoices.length > 0 && (
          <div className="flex justify-center py-5">
            <LoaderCircle
              size={20}
              className="animate-spin text-neutral-400"
            />
            <span className="ml-2 text-sm text-neutral-400">
              Cargando más boletas...
            </span>
          </div>
        )}

        {!sales.hasMoreInvoices && sales.invoices.length > 0 && (
          <p className="py-5 text-center text-xs text-neutral-400">
            Has llegado al final del historial.
          </p>
        )}
      </section>

      {/* MODAL DE RESUMEN */}
      {(sales.loadingInvoiceDetail || invoice) && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              sales.closeInvoiceDetail();
            }
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <header className="flex items-center justify-between border-b border-neutral-100 p-5">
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

            <div className="overflow-y-auto p-5">
              {sales.loadingInvoiceDetail || !invoice ? (
                <div className="flex justify-center py-12">
                  <LoaderCircle className="animate-spin text-neutral-400" />
                </div>
              ) : (
                <div className="space-y-5">
                  {/* CLIENTA */}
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
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
