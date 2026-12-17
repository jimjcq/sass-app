

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
} from "lucide-react";

export type AgendaView = "day" | "month";

interface Props {
  view: AgendaView;
  date: Date;
  onViewChange: (view: AgendaView) => void;
  onDateChange: (date: Date) => void;
}

export default function AgendaToolbar({
  view,
  date,
  onViewChange,
  onDateChange,
}: Props) {
  const formattedDate = new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Lima",
  }).format(date);

  const changeDate = (amount: number) => {
    const next = new Date(date);

    if (view === "day") {
      next.setDate(next.getDate() + amount);
    } else {
      next.setMonth(next.getMonth() + amount);
    }

    onDateChange(next);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-xl border border-neutral-200">
          <button
            onClick={() => changeDate(-1)}
            className="p-2.5 text-neutral-600 transition hover:bg-neutral-100"
            aria-label="Anterior"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            onClick={() => changeDate(1)}
            className="border-l border-neutral-200 p-2.5 text-neutral-600 transition hover:bg-neutral-100"
            aria-label="Siguiente"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        <button
          onClick={() => onDateChange(new Date())}
          className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
        >
          Hoy
        </button>

        <div className="hidden sm:block">
          <p className="text-sm font-semibold capitalize text-neutral-900">
            {formattedDate}
          </p>
        </div>
      </div>

      <div className="flex rounded-xl bg-neutral-100 p-1">
        <button
          onClick={() => onViewChange("day")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            view === "day"
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <CalendarDays size={16} />
          Día
        </button>

        <button
          onClick={() => onViewChange("month")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            view === "month"
              ? "bg-white text-neutral-900 shadow-sm"
              : "text-neutral-500 hover:text-neutral-900"
          }`}
        >
          <CalendarRange size={16} />
          Mes
        </button>
      </div>
    </div>
  );
}
