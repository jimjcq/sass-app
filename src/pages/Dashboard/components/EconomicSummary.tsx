

import {
  ReceiptText,
  Wallet,
  TrendingUp,
  PiggyBank,
} from "lucide-react";

import type { DashboardEconomics } from "../../../services/dashboard.service";

interface Props {
  economics: DashboardEconomics;
  loading: boolean;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(amount);

export default function EconomicSummary({
  economics,
  loading,
}: Props) {
  const items = [
    {
      label: "Ventas realizadas",
      value: economics.salesTotal,
      description: `${economics.salesCount} ${
        economics.salesCount === 1 ? "venta" : "ventas"
      } hoy`,
      icon: ReceiptText,
    },
    {
      label: "Dinero recibido",
      value: economics.receivedToday,
      description: "Ingresos registrados hoy",
      icon: Wallet,
    },
    {
      label: "Saldo pendiente",
      value: economics.pendingBalance,
      description: "Por cobrar de las ventas de hoy",
      icon: TrendingUp,
    },
  ];

  return (
    <section>
      <div className="mb-3">
        <h2 className="font-semibold text-neutral-900">
          Resumen económico
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          Resumen de los movimientos de hoy
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isReceived = item.label === "Dinero recibido";

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 text-neutral-500">
                <Icon size={17} />
                <p className="text-xs font-medium">
                  {item.label}
                </p>
              </div>

              <p className="mt-3 text-xl font-bold tracking-tight text-neutral-900">
                {loading ? (
                  <span className="inline-block h-7 w-28 animate-pulse rounded bg-neutral-100" />
                ) : (
                  formatCurrency(item.value)
                )}
              </p>

              <p className="mt-1 text-xs text-neutral-400">
                {loading ? "Cargando..." : item.description}
              </p>

              {/* DESGLOSE DE DINERO RECIBIDO */}
              {isReceived && (
                <div className="mt-4 space-y-3 border-t border-neutral-100 pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <ReceiptText
                        size={14}
                        className="shrink-0 text-neutral-400"
                      />
                      <span className="text-xs text-neutral-600">
                        Pagos de boletas
                      </span>
                    </div>

                    <span className="shrink-0 text-xs font-semibold text-neutral-800">
                      {loading
                        ? "..."
                        : formatCurrency(economics.receivedFromPayments)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <PiggyBank
                        size={14}
                        className="shrink-0 text-neutral-400"
                      />
                      <span className="text-xs text-neutral-600">
                        Adelantos recibidos
                      </span>
                    </div>

                    <span className="shrink-0 text-xs font-semibold text-neutral-800">
                      {loading
                        ? "..."
                        : formatCurrency(economics.receivedFromDeposits)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

