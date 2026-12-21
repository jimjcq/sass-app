

import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
} from "lucide-react";
import { motion } from "motion/react";

export type AgendaView = "day" | "month";

interface Props {
  view: AgendaView;
  date: Date;
  onViewChange: (view: AgendaView) => void;
  onDateChange: (date: Date) => void;
}

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Lima",
});

const monthFormatter = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: "America/Lima",
});

export default function AgendaToolbar({
  view,
  date,
  onViewChange,
  onDateChange,
}: Props) {
  const formattedDate =
    view === "day"
      ? dateFormatter.format(date)
      : monthFormatter.format(date);

  const changeDate = (amount: number) => {
    const next = new Date(date);

    if (view === "day") {
      next.setDate(next.getDate() + amount);
    } else {
      const currentDay = next.getDate();

      // Evita desbordamientos al cambiar de mes.
      next.setDate(1);
      next.setMonth(next.getMonth() + amount);

      const lastDay = new Date(
        next.getFullYear(),
        next.getMonth() + 1,
        0
      ).getDate();

      next.setDate(Math.min(currentDay, lastDay));
    }

    onDateChange(next);
  };

  const goToday = () => {
    onDateChange(new Date());
  };

  return (
    <section className="
      rounded-2xl border border-neutral-200/80
      bg-white p-3 shadow-sm shadow-neutral-900/[0.02]
      dark:border-neutral-800 dark:bg-neutral-900
      sm:p-4
    ">

      {/* Navegación de fechas */}
      <div className="flex items-center justify-between gap-3">

        <div className="flex min-w-0 items-center gap-2">
          {/* Flechas */}
          <div className="
            flex shrink-0 items-center rounded-xl
            border border-neutral-200 bg-white
            dark:border-neutral-700 dark:bg-neutral-900
          ">
            <button
              type="button"
              onClick={() => changeDate(-1)}
              aria-label="Fecha anterior"
              className="
                flex h-10 w-9 items-center justify-center
                rounded-l-xl text-neutral-600
                transition-colors hover:bg-neutral-100
                active:bg-neutral-200
                dark:text-neutral-300 dark:hover:bg-neutral-800
              "
            >
              <ChevronLeft size={19} />
            </button>

            <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-700" />

            <button
              type="button"
              onClick={() => changeDate(1)}
              aria-label="Fecha siguiente"
              className="
                flex h-10 w-9 items-center justify-center
                rounded-r-xl text-neutral-600
                transition-colors hover:bg-neutral-100
                active:bg-neutral-200
                dark:text-neutral-300 dark:hover:bg-neutral-800
              "
            >
              <ChevronRight size={19} />
            </button>
          </div>

          {/* Fecha */}
          <div className="min-w-0">
            <p className="
              truncate text-sm font-semibold capitalize
              text-neutral-900 dark:text-white
            ">
              {formattedDate}
            </p>

            {view === "day" && (
              <p className="mt-0.5 text-[11px] text-neutral-400">
                Vista diaria
              </p>
            )}
          </div>
        </div>

        {/* Hoy */}
        <button
          type="button"
          onClick={goToday}
          className="
            h-9 shrink-0 rounded-lg
            bg-neutral-100 px-3
            text-xs font-semibold text-neutral-800
            transition-colors hover:bg-neutral-200
            active:scale-[0.97]
            dark:bg-neutral-800 dark:text-neutral-200
            dark:hover:bg-neutral-700
          "
        >
          Hoy
        </button>
      </div>

      {/* Selector Día / Mes */}
      <div className="
        mt-3 flex rounded-xl
        bg-neutral-100 p-1
        dark:bg-neutral-800
      ">

        {/* Día */}
        <button
          type="button"
          onClick={() => onViewChange("day")}
          aria-pressed={view === "day"}
          className={`
            relative flex h-10 flex-1 items-center justify-center
            gap-2 rounded-lg text-sm font-medium
            transition-colors duration-150
            ${
              view === "day"
                ? "text-neutral-950 dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            }
          `}
        >
          {view === "day" && (
            <motion.div
              layoutId="agenda-view-indicator"
              className="
                absolute inset-0 rounded-lg
                bg-white shadow-sm
                dark:bg-neutral-700
              "
              transition={{
                type: "spring",
                stiffness: 450,
                damping: 35,
              }}
            />
          )}

          <CalendarDays size={17} className="relative z-10" />
          <span className="relative z-10">Día</span>
        </button>

        {/* Mes */}
        <button
          type="button"
          onClick={() => onViewChange("month")}
          aria-pressed={view === "month"}
          className={`
            relative flex h-10 flex-1 items-center justify-center
            gap-2 rounded-lg text-sm font-medium
            transition-colors duration-150
            ${
              view === "month"
                ? "text-neutral-950 dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
            }
          `}
        >
          {view === "month" && (
            <motion.div
              layoutId="agenda-view-indicator"
              className="
                absolute inset-0 rounded-lg
                bg-white shadow-sm
                dark:bg-neutral-700
              "
              transition={{
                type: "spring",
                stiffness: 450,
                damping: 35,
              }}
            />
          )}

          <CalendarRange size={17} className="relative z-10" />
          <span className="relative z-10">Mes</span>
        </button>
      </div>
    </section>
  );
}

