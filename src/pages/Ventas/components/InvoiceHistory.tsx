

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ReceiptText,
  ChevronRight,
  LoaderCircle,
  X,
  CalendarDays,
  Search,
  RefreshCw,
  UserRound,
} from "lucide-react";

import { useSales } from "../hooks/useSales";

interface Props {
  sales: ReturnType<typeof useSales>;
}

type DateFilter = "all" | "today" | "week" | "month";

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

function matchesDate(value: string, filter: DateFilter) {
  if (filter === "all") return true;

  const date = new Date(value);
  const now = new Date();

  if (Number.isNaN(date.getTime())) return false;

  if (filter === "today") {
    return date.toDateString() === now.toDateString();
  }

  if (filter === "week") {
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    return date >= start && date <= now;
  }

  if (filter === "month") {
    return (
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear()
    );
  }

  return true;
}

export default function InvoiceHistory({ sales }: Props) {
  const observerTarget = useRef<HTMLDivElement | null>(null);

  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");

  const hasActiveFilters =
    search.trim().length > 0 || dateFilter !== "all";

  // FILTRAR BOLETAS CARGADAS
  const filteredInvoices = useMemo(() => {
    const term = search.trim().toLowerCase();

    return sales.invoices.filter((invoice) => {
      const matchesSearch =
        !term ||
        String(invoice.id).includes(term.replace(/^#/, "")) ||
        invoice.client.name.toLowerCase().includes(term);

      const matchesPeriod = matchesDate(
        invoice.createdAt,
        dateFilter
      );

      return matchesSearch && matchesPeriod;
    });
  }, [sales.invoices, search, dateFilter]);

  // RESUMEN DE LOS RESULTADOS VISIBLES
  const visibleTotal = useMemo(
    () =>
      filteredInvoices.reduce(
        (sum, invoice) => sum + Number(invoice.totalToPay),
        0
      ),
    [filteredInvoices]
  );

  // SCROLL INFINITO: solo cuando no hay filtros activos
  useEffect(() => {
    const element = observerTarget.current;

    if (
      !element ||
      hasActiveFilters ||
      !sales.hasMoreInvoices ||
      sales.loadingInvoices
    ) {
      return;
    }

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
  }, [
    sales.hasMoreInvoices,
    sales.loadingInvoices,
    hasActiveFilters,
  ]);

  const invoice = sales.selectedInvoice;

  // ADELANTO UTILIZADO
  const advanceAmount = invoice
    ? Number(
        (invoice as typeof invoice & {
          advanceAmount?: string | number;
        }).advanceAmount ?? 0
      )
    : 0;

  // DINERO RECIBIDO HOY
  const receivedToday = invoice
    ? invoice.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      )
    : 0;

  return (
    <>
      <section className="mt-8 space-y-4">

        {/* RESUMEN */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center gap-2 text-neutral-500">
              <ReceiptText size={17} />
              <span className="text-xs font-medium">
                Boletas mostradas
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-neutral-900">
              {filteredInvoices.length}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              De las boletas cargadas
            </p>
          </div>

          <div className="rounded-2xl border border-neutral-200 bg-white p-4">
            <div className="flex items-center gap-2 text-neutral-500">
              <span className="text-sm font-semibold">S/</span>
              <span className="text-xs font-medium">
                Total mostrado
              </span>
            </div>

            <p className="mt-2 text-2xl font-bold text-neutral-900">
              S/ {money(visibleTotal)}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Según los filtros actuales
            </p>
          </div>
        </div>

        {/* HISTORIAL */}
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">

          {/* ENCABEZADO */}
          <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ReceiptText size={20} className="text-neutral-700" />
                <h2 className="font-semibold text-neutral-900">
                  Historial de ventas
                </h2>
              </div>

              <p className="mt-1 text-xs text-neutral-500">
                Consulta y revisa tus boletas registradas.
              </p>
            </div>

            <button
              type="button"
              onClick={() => sales.refreshInvoices()}
              disabled={sales.loadingInvoices}
              className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={
                  sales.loadingInvoices ? "animate-spin" : ""
                }
              />
              Actualizar
            </button>
          </div>

          {/* BUSCADOR Y FILTROS */}
          <div className="space-y-3 border-b border-neutral-100 p-4">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por boleta o nombre de clienta..."
                className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-neutral-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  ["all", "Todas"],
                  ["today", "Hoy"],
                  ["week", "Últimos 7 días"],
                  ["month", "Este mes"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDateFilter(value)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                    dateFilter === value
                      ? "bg-neutral-900 text-white"
                      : "border border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                  }`}
                >
                  {label}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDateFilter("all");
                  }}
                  className="ml-auto text-xs font-medium text-neutral-500 hover:text-neutral-900"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          </div>

          {/* LISTADO */}
          {sales.loadingInvoices && sales.invoices.length === 0 ? (
            <div className="flex justify-center py-16">
              <LoaderCircle
                className="animate-spin text-neutral-400"
                size={24}
              />
            </div>
          ) : filteredInvoices.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-neutral-100">
                <ReceiptText
                  size={22}
                  className="text-neutral-400"
                />
              </div>

              <p className="mt-3 text-sm font-semibold text-neutral-800">
                {sales.invoices.length === 0
                  ? "Todavía no hay ventas"
                  : "No encontramos resultados"}
              </p>

              <p className="mt-1 text-xs text-neutral-400">
                {sales.invoices.length === 0
                  ? "Las boletas registradas aparecerán aquí."
                  : "Prueba con otro nombre o cambia los filtros."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100">
              {filteredInvoices.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => sales.openInvoiceDetail(item.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-neutral-50 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
                      <ReceiptText size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-neutral-900">
                        Boleta #{item.id}
                      </p>

                      <p className="mt-0.5 truncate text-sm text-neutral-700">
                        {item.client.name}
                      </p>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                        <CalendarDays size={12} />
                        <span>{formatDate(item.createdAt)}</span>
                        <span>·</span>
                        <span>{item.user.name}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <p className="text-sm font-bold text-neutral-900">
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

          {/* CARGA DE MÁS RESULTADOS */}
          <div ref={observerTarget} className="h-1" />

          {sales.loadingInvoices && sales.invoices.length > 0 && (
            <div className="flex items-center justify-center gap-2 py-5">
              <LoaderCircle
                size={17}
                className="animate-spin text-neutral-400"
              />
              <span className="text-xs text-neutral-400">
                Cargando boletas...
              </span>
            </div>
          )}

          {hasActiveFilters && sales.hasMoreInvoices && (
            <div className="border-t border-neutral-100 p-4 text-center">
              <button
                type="button"
                disabled={sales.loadingInvoices}
                onClick={() => sales.loadMoreInvoices()}
                className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 disabled:opacity-50"
              >
                {sales.loadingInvoices
                  ? "Cargando..."
                  : "Cargar más boletas"}
              </button>
              <p className="mt-1 text-xs text-neutral-400">
                La búsqueda considera las boletas que ya has cargado.
              </p>
            </div>
          )}

          {!sales.hasMoreInvoices &&
            sales.invoices.length > 0 && (
              <p className="border-t border-neutral-100 py-4 text-center text-xs text-neutral-400">
                Has llegado al final del historial.
              </p>
            )}
        </div>
      </section>

      {/* MODAL DE DETALLE DE BOLETA */}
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

