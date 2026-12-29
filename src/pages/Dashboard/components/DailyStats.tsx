

import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
} from "lucide-react";

import type { DashboardStats } from "../types/dashboard.types";

interface Props {
  stats: DashboardStats;
  loading: boolean;
  onRefresh: () => void;
}

export default function DailyStats({
  stats,
  loading,
  onRefresh,
}: Props) {
  const items = [
    {
      label: "Citas de hoy",
      value: stats.total,
      icon: CalendarDays,
    },
    {
      label: "Atendidas",
      value: stats.completed,
      icon: CheckCircle2,
    },
    {
      label: "Por atender",
      value: stats.scheduled,
      icon: Clock3,
    },
    {
      label: "Canceladas",
      value: stats.cancelled,
      icon: XCircle,
    },
  ];

  return (
    <section className="min-w-0">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900 sm:text-base">
          Resumen de hoy
        </h2>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          aria-label="Actualizar resumen"
          className="
            flex size-8 items-center justify-center rounded-lg
            text-neutral-400 transition-colors
            hover:bg-neutral-100 hover:text-neutral-700
            disabled:opacity-50
          "
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="
                min-w-0 rounded-xl border border-neutral-200
                bg-white p-3
                sm:rounded-2xl sm:p-4
              "
            >
              <div className="flex min-w-0 items-center justify-between gap-1.5">
                <p className="truncate text-[11px] font-medium text-neutral-500 sm:text-xs">
                  {item.label}
                </p>

                <Icon
                  size={16}
                  className="shrink-0 text-neutral-400 sm:size-[18px]"
                />
              </div>

              <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900 sm:mt-3 sm:text-3xl">
                {loading ? "—" : item.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

