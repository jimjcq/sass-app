

import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { AgendaAppointment } from "../types/agenda.types";

interface Props {
  date: Date;
  appointments: AgendaAppointment[];
  onDateChange: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

const TIME_ZONE = "America/Lima";

const weekDays = ["L", "M", "M", "J", "V", "S", "D"];

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const monthFormatter = new Intl.DateTimeFormat("es-PE", {
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});

function getDateKey(date: Date) {
  return dateFormatter.format(date);
}

function getLimaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === "year")?.value),
    month: Number(parts.find((p) => p.type === "month")?.value) - 1,
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

function getLocalDate(year: number, month: number, day: number) {
  return new Date(year, month, day, 12, 0, 0);
}

export default function MonthCalendar({
  date,
  appointments,
  onDateChange,
  onSelectDay,
}: Props) {
  const { year, month } = getLimaDateParts(date);

  const monthLabel = monthFormatter.format(date);

  const calendar = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const offset = (firstDay.getDay() + 6) % 7;
    const totalCells = Math.ceil(
      (offset + lastDay.getDate()) / 7
    ) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - offset + 1;

      if (dayNumber < 1 || dayNumber > lastDay.getDate()) {
        return null;
      }

      return getLocalDate(year, month, dayNumber);
    });
  }, [year, month]);

  const appointmentCounts = useMemo(() => {
    return appointments.reduce<Record<string, number>>(
      (counts, appointment) => {
        const appointmentDate = new Date(appointment.scheduledAt);

        if (Number.isNaN(appointmentDate.getTime())) {
          return counts;
        }

        const key = getDateKey(appointmentDate);
        counts[key] = (counts[key] ?? 0) + 1;

        return counts;
      },
      {}
    );
  }, [appointments]);

  const todayKey = getDateKey(new Date());

  const changeMonth = (amount: number) => {
    onDateChange(getLocalDate(year, month + amount, 1));
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm shadow-neutral-900/[0.02] dark:border-neutral-800 dark:bg-neutral-900">

      {/* Encabezado */}
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3.5 dark:border-neutral-800">
        <div>
          <h2 className="text-base font-bold capitalize tracking-tight text-neutral-900 dark:text-white">
            {monthLabel}
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            Selecciona un día para ver sus citas
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            aria-label="Mes anterior"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-100 active:scale-95 dark:hover:bg-neutral-800"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            aria-label="Mes siguiente"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-100 active:scale-95 dark:hover:bg-neutral-800"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      {/* Días de la semana */}
      <div className="grid grid-cols-7 border-b border-neutral-100 bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-950/40">
        {weekDays.map((day, index) => (
          <div
            key={index}
            className="py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral-400"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendario */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${year}-${month}`}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -3 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="grid grid-cols-7"
        >
          {calendar.map((day, index) => {
            if (!day) {
              return (
                <div
                  key={`empty-${index}`}
                  className="min-h-[76px] border-b border-r border-neutral-100 bg-neutral-50/30 dark:border-neutral-800 dark:bg-neutral-950/20 sm:min-h-28"
                />
              );
            }

            const key = getDateKey(day);
            const count = appointmentCounts[key] ?? 0;
            const isToday = key === todayKey;

            return (
              <motion.button
                key={key}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => onSelectDay(day)}
                aria-label={`${day.getDate()} de ${monthLabel}, ${count} citas`}
                className="group flex min-h-[76px] flex-col items-center border-b border-r border-neutral-100 px-1 py-2 transition-colors hover:bg-violet-50/50 dark:border-neutral-800 dark:hover:bg-violet-950/20 sm:min-h-28 sm:items-start sm:px-3 sm:py-3"
              >
                <span
                  className={`
                    flex h-8 w-8 items-center justify-center rounded-full
                    text-xs font-semibold tabular-nums transition-colors
                    sm:h-9 sm:w-9 sm:text-sm
                    ${
                      isToday
                        ? "bg-violet-600 text-white shadow-sm shadow-violet-600/20"
                        : "text-neutral-700 group-hover:bg-violet-100 group-hover:text-violet-700 dark:text-neutral-300 dark:group-hover:bg-violet-950 dark:group-hover:text-violet-300"
                    }
                  `}
                >
                  {day.getDate()}
                </span>

                {count > 0 && (
                  <>
                    <span className="mt-1 hidden w-full truncate rounded-md bg-violet-50 px-1.5 py-1 text-[10px] font-semibold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 sm:block">
                      {count} {count === 1 ? "cita" : "citas"}
                    </span>

                    <div className="mt-1 flex items-center gap-1 sm:hidden">
                      {Array.from(
                        { length: Math.min(count, 3) },
                        (_, i) => (
                          <span
                            key={i}
                            className="h-1.5 w-1.5 rounded-full bg-violet-500"
                          />
                        )
                      )}
                      {count > 3 && (
                        <span className="text-[9px] font-semibold text-violet-600">
                          +{count - 3}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

