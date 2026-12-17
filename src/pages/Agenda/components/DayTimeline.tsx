

import { Clock3 } from "lucide-react";
import type { AgendaAppointment } from "../types/agenda.types";

interface Props {
  appointments: AgendaAppointment[];
  onSelect: (appointment: AgendaAppointment) => void;
  onSelectGroup: (
    time: string,
    appointments: AgendaAppointment[]
  ) => void;
  onCreate: (time: string) => void;
}

const TIME_ZONE = "America/Lima";

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const getAppointmentTime = (scheduledAt: string) => {
  const date = new Date(scheduledAt);

  if (Number.isNaN(date.getTime())) return null;

  return timeFormatter.format(date);
};

const statusStyles = {
  SCHEDULED: "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CANCELLED: "bg-neutral-100 text-neutral-500 border-neutral-200",
  DECLINED: "bg-rose-50 text-rose-700 border-rose-200",
} as const;

const statusLabels = {
  SCHEDULED: "Programada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  DECLINED: "Rechazada",
} as const;

function AppointmentCard({
  appointment,
  onClick,
}: {
  appointment: AgendaAppointment;
  onClick: () => void;
}) {
  const time = getAppointmentTime(appointment.scheduledAt);

  return (
    <button
      type="button"
      onClick={onClick}
      className="min-w-0 rounded-xl border border-neutral-200 bg-white p-3 text-left transition hover:border-neutral-400 hover:shadow-sm"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <p className="truncate text-sm font-semibold text-neutral-900">
          {appointment.clientName}
        </p>

        <span
          className={`shrink-0 rounded-full border px-2 py-1 text-[10px] font-medium ${
            statusStyles[appointment.status]
          }`}
        >
          {statusLabels[appointment.status]}
        </span>
      </div>

      <div className="space-y-1">
        {appointment.services.map((service, index) => (
          <p
            key={`${appointment.id}-${index}`}
            className="truncate text-xs text-neutral-500"
          >
            {service}
          </p>
        ))}
      </div>

      {time && (
        <div className="mt-3 flex items-center gap-1 text-xs text-neutral-400">
          <Clock3 size={13} />
          {time}
        </div>
      )}
    </button>
  );
}

export default function DayTimeline({
  appointments,
  onSelect,
  onSelectGroup,
  onCreate,
}: Props) {
  const grouped = appointments.reduce<
    Record<string, AgendaAppointment[]>
  >((groups, appointment) => {
    const time = getAppointmentTime(appointment.scheduledAt);

    if (!time) return groups;

    if (!groups[time]) {
      groups[time] = [];
    }

    groups[time].push(appointment);

    return groups;
  }, {});

  const hours = Object.keys(grouped).sort();

  if (hours.length === 0) {
    return (
      <div className="rounded-2xl border border-neutral-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
          <Clock3 size={23} />
        </div>

        <h3 className="mt-4 font-semibold text-neutral-900">
          No hay citas para este día
        </h3>

        <p className="mt-1 text-sm text-neutral-500">
          Las citas que registres aparecerán aquí.
        </p>

        <button
          type="button"
          onClick={() => onCreate("09:00")}
          className="mt-5 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
        >
          Crear primera cita
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      {hours.map((hour) => {
        const items = grouped[hour].sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        );

        const visible = items.slice(0, 3);
        const remaining = items.length - visible.length;

        return (
          <div
            key={hour}
            className="grid grid-cols-[76px_minmax(0,1fr)] border-b border-neutral-100 last:border-b-0"
          >
            <div className="border-r border-neutral-100 px-3 py-4">
              <p className="text-sm font-semibold tabular-nums text-neutral-800">
                {hour}
              </p>
            </div>

            <div className="min-w-0 p-3">
              <div className="grid grid-cols-1 gap-2 xl:grid-cols-3">
                {visible.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    onClick={() => onSelect(appointment)}
                  />
                ))}

                {remaining > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectGroup(hour, items)}
                    aria-label={`Ver las ${items.length} citas de las ${hour}`}
                    className="flex min-h-20 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-sm font-semibold text-neutral-600 transition hover:border-neutral-500 hover:bg-neutral-100"
                  >
                    +{remaining} más
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

