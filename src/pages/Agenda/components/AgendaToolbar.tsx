import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  CalendarCheck,
} from "lucide-react";
import { motion } from "motion/react";

export type AgendaView = "day" | "week" | "month";

interface Props {
  view: AgendaView;
  date: Date;
  onViewChange: (view: AgendaView) => void;
  onDateChange: (date: Date) => void;
}

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Lima",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "numeric",
  month: "short",
  timeZone: "America/Lima",
});

const monthFormatter = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: "America/Lima",
});

function getWeekStart(date: Date) {
  const result = new Date(date);
  const day = result.getDay();
  const difference = day === 0 ? -6 : 1 - day;

  result.setDate(result.getDate() + difference);
  result.setHours(12, 0, 0, 0);

  return result;
}

function getWeekEnd(date: Date) {
  const result = getWeekStart(date);
  result.setDate(result.getDate() + 6);

  return result;
}

function formatWeek(date: Date) {
  const start = getWeekStart(date);
  const end = getWeekEnd(date);

  if (
    start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear()
  ) {
    return `${start.getDate()} – ${new Intl.DateTimeFormat("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "America/Lima",
    }).format(end)}`;
  }

  return `${shortDateFormatter.format(start)} – ${new Intl.DateTimeFormat(
    "es-PE",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "America/Lima",
    }
  ).format(end)}`;
}

export default function AgendaToolbar({
  view,
  date,
  onViewChange,
  onDateChange,
}: Props) {
  const formattedDate =
    view === "day"
      ? dateFormatter.format(date)
      : view === "week"
        ? formatWeek(date)
        : monthFormatter.format(date);

  const changeDate = (amount: number) => {
    const next = new Date(date);

    if (view === "day") {
      next.setDate(next.getDate() + amount);
    } else if (view === "week") {
      next.setDate(next.getDate() + amount * 7);
    } else {
      const currentDay = next.getDate();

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

  const views = [
    {
      id: "day" as const,
      label: "Día",
      icon: CalendarDays,
    },
    {
      id: "week" as const,
      label: "Semana",
      icon: CalendarCheck,
    },
    {
      id: "month" as const,
      label: "Mes",
      icon: CalendarRange,
    },
  ];

  return (
    <section
      className="
        rounded-2xl border border-neutral-200/80
        bg-white p-3 shadow-sm shadow-neutral-900/[0.02]
        dark:border-neutral-800 dark:bg-neutral-900
        sm:p-4
      "
    >
      {/* Encabezado móvil */}
      <div className="mb-3 flex items-center justify-between sm:hidden">
        <div className="min-w-0">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Agenda · {view === "day" ? "Vista diaria" : view === "week" ? "Vista semanal" : "Vista mensual"}
          </p>

          <h2 className="truncate text-base font-semibold capitalize text-neutral-950 dark:text-white">
            {formattedDate}
          </h2>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
          <CalendarDays size={19} />
        </div>
      </div>

      {/* Navegación principal */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        {/* Fecha y navegación */}
        <div className="flex min-w-0 items-center justify-between gap-3 sm:justify-start">

          <div className="flex shrink-0 items-center overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700">
            <button
              type="button"
              onClick={() => changeDate(-1)}
              aria-label="Periodo anterior"
              className="
                flex h-10 w-10 items-center justify-center
                text-neutral-600 transition-colors
                hover:bg-neutral-100 active:bg-neutral-200
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-inset focus-visible:ring-neutral-400
                dark:text-neutral-300 dark:hover:bg-neutral-800
              "
            >
              <ChevronLeft size={19} />
            </button>

            <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-700" />

            <button
              type="button"
              onClick={() => changeDate(1)}
              aria-label="Periodo siguiente"
              className="
                flex h-10 w-10 items-center justify-center
                text-neutral-600 transition-colors
                hover:bg-neutral-100 active:bg-neutral-200
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-inset focus-visible:ring-neutral-400
                dark:text-neutral-300 dark:hover:bg-neutral-800
              "
            >
              <ChevronRight size={19} />
            </button>
          </div>

          {/* Fecha desktop */}
          <div className="hidden min-w-0 sm:block">
            <h2 className="truncate text-sm font-semibold capitalize text-neutral-900 dark:text-white">
              {formattedDate}
            </h2>

            <p className="mt-0.5 text-xs text-neutral-400">
              {view === "day"
                ? "Vista diaria"
                : view === "week"
                  ? "Vista semanal"
                  : "Vista mensual"}
            </p>
          </div>

          <button
            type="button"
            onClick={goToday}
            className="
              h-9 shrink-0 rounded-lg border border-neutral-200
              px-3 text-xs font-semibold text-neutral-700
              transition-colors hover:bg-neutral-100
              active:scale-[0.97]
              focus-visible:outline-none focus-visible:ring-2
              focus-visible:ring-neutral-400
              dark:border-neutral-700 dark:text-neutral-200
              dark:hover:bg-neutral-800
            "
          >
            Hoy
          </button>
        </div>

        {/* Selector de vistas */}
        <div className="flex rounded-xl bg-neutral-100 p-1 dark:bg-neutral-800">
          {views.map(({ id, label, icon: Icon }) => {
            const active = view === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onViewChange(id)}
                aria-pressed={active}
                className={`
                  relative flex h-9 flex-1 items-center
                  justify-center gap-1.5 rounded-lg px-3
                  text-xs font-semibold transition-colors
                  sm:flex-none sm:px-4 sm:text-sm
                  focus-visible:outline-none focus-visible:ring-2
                  focus-visible:ring-neutral-400
                  ${
                    active
                      ? "text-neutral-950 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200"
                  }
                `}
              >
                {active && (
                  <motion.div
                    layoutId="agenda-view-indicator"
                    className="
                      absolute inset-0 rounded-lg bg-white shadow-sm
                      dark:bg-neutral-700
                    "
                    transition={{
                      type: "spring",
                      stiffness: 450,
                      damping: 35,
                    }}
                  />
                )}

                <Icon size={16} className="relative z-10 shrink-0" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
