

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { AgendaAppointment } from "../types/agenda.types";

interface Props {
  date: Date;
  appointments: AgendaAppointment[];
  onDateChange: (date: Date) => void;
  onSelectDay: (date: Date) => void;
}

const TIME_ZONE = "America/Lima";

const weekDays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const getDateKey = (date: Date) => dateKeyFormatter.format(date);

export default function MonthCalendar({
  date,
  appointments,
  onDateChange,
  onSelectDay,
}: Props) {
  const year = date.getFullYear();
  const month = date.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  // Convertimos domingo (0) a la última columna.
  const offset = (firstDay.getDay() + 6) % 7;
  const totalCells = Math.ceil((offset + lastDay.getDate()) / 7) * 7;

  const days = Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - offset + 1;

    if (dayNumber < 1 || dayNumber > lastDay.getDate()) {
      return null;
    }

    return new Date(year, month, dayNumber);
  });

  const monthLabel = new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);

  const appointmentCounts = appointments.reduce<Record<string, number>>(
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

  const todayKey = getDateKey(new Date());

  const changeMonth = (amount: number) => {
    onDateChange(new Date(year, month + amount, 1));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-100 p-4">
        <h2 className="text-lg font-bold capitalize text-neutral-900">
          {monthLabel}
        </h2>

        <div className="flex gap-1">
          <button
            onClick={() => changeMonth(-1)}
            className="rounded-lg p-2 text-neutral-600 transition hover:bg-neutral-100"
            aria-label="Mes anterior"
          >
            <ChevronLeft size={19} />
          </button>

          <button
            onClick={() => changeMonth(1)}
            className="rounded-lg p-2 text-neutral-600 transition hover:bg-neutral-100"
            aria-label="Mes siguiente"
          >
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-neutral-100">
        {weekDays.map((day) => (
          <div
            key={day}
            className="py-3 text-center text-xs font-semibold text-neutral-500"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          if (!day) {
            return (
              <div
                key={`empty-${index}`}
                className="min-h-28 border-b border-r border-neutral-100 bg-neutral-50/50"
              />
            );
          }

          const count = appointmentCounts[getDateKey(day)] ?? 0;
          const isToday = getDateKey(day) === todayKey;

          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDay(day)}
              className="min-h-28 border-b border-r border-neutral-100 p-2 text-left transition hover:bg-neutral-50"
            >
              <span
                className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  isToday
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-700"
                }`}
              >
                {day.getDate()}
              </span>

              {count > 0 && (
                <div className="mt-2 rounded-lg bg-blue-50 px-2 py-1.5">
                  <p className="text-xs font-semibold text-blue-700">
                    {count} {count === 1 ? "cita" : "citas"}
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

