

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { AgendaAppointment } from "../types/agenda.types";

interface Props {
  date: Date;
  appointments: AgendaAppointment[];
  onSelect: (appointment: AgendaAppointment) => void;
  onCreate: (date: Date) => void;
}

const TIME_ZONE = "America/Lima";

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const dayFormatter = new Intl.DateTimeFormat("es-PE", {
  timeZone: TIME_ZONE,
  weekday: "short",
});

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
});

const timeFormatter = new Intl.DateTimeFormat("es-PE", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const statusStyles = {
  SCHEDULED: {
    label: "Programada",
    dot: "bg-blue-500",
    card: "border-blue-200 bg-blue-50/70 hover:bg-blue-50",
    text: "text-blue-800",
  },
  CONFIRMED: {
    label: "Confirmada",
    dot: "bg-emerald-500",
    card: "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50",
    text: "text-emerald-800",
  },
  COMPLETED: {
    label: "Completada",
    dot: "bg-teal-600",
    card: "border-teal-200 bg-teal-50/70 hover:bg-teal-50",
    text: "text-teal-800",
  },
  CANCELLED: {
    label: "Cancelada",
    dot: "bg-neutral-400",
    card: "border-neutral-200 bg-neutral-50 hover:bg-neutral-100",
    text: "text-neutral-600",
  },
  DECLINED: {
    label: "No desea servicio",
    dot: "bg-rose-500",
    card: "border-rose-200 bg-rose-50/70 hover:bg-rose-50",
    text: "text-rose-800",
  },
} as const;

type Status = keyof typeof statusStyles;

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

function getDateKey(date: Date) {
  return dateKeyFormatter.format(date);
}

// Creamos las fechas al mediodía de Lima para evitar
// problemas de cambio de día por diferencias horarias.
function createLimaDate(year: number, month: number, day: number) {
  return new Date(Date.UTC(year, month, day, 17));
}

function getWeekDays(date: Date) {
  const { year, month, day } = getLimaDateParts(date);

  const selected = new Date(Date.UTC(year, month, day));
  const weekday = selected.getUTCDay();
  const daysFromMonday = weekday === 0 ? 6 : weekday - 1;

  const monday = new Date(selected);
  monday.setUTCDate(monday.getUTCDate() - daysFromMonday);

  return Array.from({ length: 7 }, (_, index) => {
    const current = new Date(monday);
    current.setUTCDate(current.getUTCDate() + index);

    return createLimaDate(
      current.getUTCFullYear(),
      current.getUTCMonth(),
      current.getUTCDate()
    );
  });
}

function getAppointmentTime(scheduledAt: string) {
  const parsed = new Date(scheduledAt);

  if (Number.isNaN(parsed.getTime())) return null;

  return timeFormatter.format(parsed);
}

function AppointmentCard({
  appointment,
  onClick,
}: {
  appointment: AgendaAppointment;
  onClick: () => void;
}) {
  const time = getAppointmentTime(appointment.scheduledAt);
  const status =
    statusStyles[appointment.status as Status] ??
    statusStyles.SCHEDULED;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      className={`
        w-full rounded-lg border p-2.5 text-left
        transition-colors duration-150
        ${status.card}
      `}
    >
      <div className="flex items-center gap-1.5">
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${status.dot}`}
        />
        <span
          className={`text-[11px] font-semibold tabular-nums ${status.text}`}
        >
          {time ?? "--:--"}
        </span>
      </div>

      <p className="mt-1.5 truncate text-xs font-semibold text-neutral-900">
        {appointment.clientName}
      </p>

      <p className="mt-0.5 line-clamp-2 text-[10px] text-neutral-500">
        {appointment.services?.join(" · ") || "Sin servicios"}
      </p>

      <p className={`mt-1.5 text-[10px] font-medium ${status.text}`}>
        {status.label}
      </p>
    </motion.button>
  );
}

export default function AgendaWeekView({
  date,
  appointments,
  onSelect,
  onCreate,
}: Props) {
  const days = useMemo(() => getWeekDays(date), [date]);

  const todayKey = getDateKey(new Date());

  const [selectedDayKey, setSelectedDayKey] = useState(
    getDateKey(date)
  );

  useEffect(() => {
    setSelectedDayKey(getDateKey(date));
  }, [date]);

  const appointmentsByDay = useMemo(() => {
    const grouped: Record<string, AgendaAppointment[]> = {};

    for (const appointment of appointments) {
      const parsed = new Date(appointment.scheduledAt);

      if (Number.isNaN(parsed.getTime())) continue;

      const key = getDateKey(parsed);

      if (!grouped[key]) grouped[key] = [];

      grouped[key].push(appointment);
    }

    Object.values(grouped).forEach((items) => {
      items.sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() -
          new Date(b.scheduledAt).getTime()
      );
    });

    return grouped;
  }, [appointments]);

  const selectedDay =
    days.find((day) => getDateKey(day) === selectedDayKey) ??
    days[0];

  const selectedAppointments =
    appointmentsByDay[getDateKey(selectedDay)] ?? [];

  const renderDay = (day: Date) => {
    const key = getDateKey(day);
    const dayAppointments = appointmentsByDay[key] ?? [];
    const isToday = key === todayKey;

    return (
      <div
        key={key}
        className="flex min-w-0 flex-col"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">
              {dayFormatter.format(day).replace(".", "")}
            </p>

            <p
              className={`
                mt-0.5 text-sm font-bold capitalize
                ${isToday ? "text-violet-700" : "text-neutral-900"}
              `}
            >
              {dateFormatter.format(day)}
            </p>
          </div>

          <span className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-semibold text-neutral-500">
            {dayAppointments.length}
          </span>
        </div>

        <div className="flex flex-col gap-2">
          {dayAppointments.length > 0 ? (
            dayAppointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onClick={() => onSelect(appointment)}
              />
            ))
          ) : (
            <div className="rounded-lg border border-dashed border-neutral-200 px-2 py-5 text-center">
              <p className="text-[11px] text-neutral-400">
                Sin citas
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => onCreate(day)}
          className="
            mt-2 flex items-center justify-center gap-1
            rounded-lg border border-dashed border-neutral-200
            py-2 text-[11px] font-medium text-neutral-400
            transition hover:border-neutral-400 hover:text-neutral-700
          "
        >
          <Plus size={13} />
          Nueva cita
        </button>
      </div>
    );
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      {/* Resumen de semana */}
      <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3 dark:border-neutral-800">
        <div>
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
            Vista semanal
          </h2>
          <p className="mt-0.5 text-xs text-neutral-400">
            {appointments.length}{" "}
            {appointments.length === 1
              ? "cita registrada"
              : "citas registradas"}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-500 dark:bg-neutral-800">
          <CalendarDays size={17} />
        </div>
      </div>

      {/* Desktop: siete columnas */}
      <div className="hidden grid-cols-7 divide-x divide-neutral-100 p-3 dark:divide-neutral-800 lg:grid">
        {days.map((day) => (
          <div key={getDateKey(day)} className="min-w-0 px-2">
            {renderDay(day)}
          </div>
        ))}
      </div>

      {/* Tablet y móvil: selector horizontal */}
      <div className="border-b border-neutral-100 px-3 py-3 dark:border-neutral-800 lg:hidden">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => {
            const key = getDateKey(day);
            const active = key === getDateKey(selectedDay);
            const isToday = key === todayKey;
            const count = appointmentsByDay[key]?.length ?? 0;

            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedDayKey(key)}
                className={`
                  flex min-w-[58px] flex-col items-center
                  rounded-xl border px-3 py-2 transition-colors
                  ${
                    active
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                      : "border-neutral-200 bg-white text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300"
                  }
                `}
              >
                <span className="text-[10px] font-medium uppercase">
                  {dayFormatter.format(day).replace(".", "")}
                </span>

                <span className="mt-1 text-sm font-bold tabular-nums">
                  {getLimaDateParts(day).day}
                </span>

                <span
                  className={`
                    mt-1 h-1 w-1 rounded-full
                    ${
                      count > 0
                        ? active
                          ? "bg-white dark:bg-neutral-900"
                          : "bg-violet-500"
                        : "bg-transparent"
                    }
                  `}
                />

                {isToday && (
                  <span className="mt-1 text-[9px] font-semibold">
                    Hoy
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Móvil: citas del día seleccionado */}
      <div className="p-3 lg:hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={getDateKey(selectedDay)}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.15 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold capitalize text-neutral-900 dark:text-white">
                  {new Intl.DateTimeFormat("es-PE", {
                    timeZone: TIME_ZONE,
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                  }).format(selectedDay)}
                </p>
                <p className="mt-0.5 text-xs text-neutral-400">
                  {selectedAppointments.length} citas
                </p>
              </div>

              <span className="flex items-center gap-1 text-xs text-neutral-400">
                <Clock3 size={13} />
                Hora local
              </span>
            </div>

            {selectedAppointments.length > 0 ? (
              <div className="flex flex-col gap-2">
                {selectedAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    onClick={() => onSelect(appointment)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-neutral-200 py-8 text-center dark:border-neutral-700">
                <CalendarDays
                  size={24}
                  className="mx-auto text-neutral-300"
                />
                <p className="mt-2 text-sm font-medium text-neutral-600 dark:text-neutral-300">
                  No hay citas este día
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Puedes agregar una nueva cita.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => onCreate(selectedDay)}
              className="
                mt-3 flex w-full items-center justify-center gap-2
                rounded-xl bg-neutral-900 px-4 py-3
                text-sm font-semibold text-white
                transition hover:bg-neutral-800 active:scale-[0.99]
                dark:bg-white dark:text-neutral-900
              "
            >
              <Plus size={16} />
              Nueva cita
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

