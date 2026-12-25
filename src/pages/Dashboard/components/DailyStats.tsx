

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
    { label: "Citas de hoy", value: stats.total, icon: CalendarDays },
    { label: "Atendidas", value: stats.completed, icon: CheckCircle2 },
    { label: "Por atender", value: stats.scheduled, icon: Clock3 },
    { label: "Canceladas", value: stats.cancelled, icon: XCircle },
  ];

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold text-neutral-900">
          Resumen de hoy
        </h2>

        <button
          onClick={onRefresh}
          disabled={loading}
          aria-label="Actualizar resumen"
          className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-neutral-200 bg-white p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-neutral-500">
                  {item.label}
                </p>
                <Icon size={18} className="shrink-0 text-neutral-400" />
              </div>

              <p className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
                {loading ? "—" : item.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
