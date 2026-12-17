

import { X, Clock3, CalendarDays } from "lucide-react";
import type { AgendaAppointment } from "../types/agenda.types";

interface Props {
  time: string;
  appointments: AgendaAppointment[];
  onClose: () => void;
  onSelect: (appointment: AgendaAppointment) => void;
}

const statusLabels = {
  SCHEDULED: "Programada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  DECLINED: "Rechazada",
} as const;

const statusStyles = {
  SCHEDULED: "bg-blue-50 text-blue-700",
  COMPLETED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-neutral-100 text-neutral-500",
  DECLINED: "bg-red-50 text-red-700",
} as const;

export default function AppointmentGroupModal({
  time,
  appointments,
  onClose,
  onSelect,
}: Props) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-950/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-group-title"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 p-5">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={19} className="text-neutral-600" />

              <h2
                id="appointment-group-title"
                className="text-lg font-bold text-neutral-900"
              >
                Citas del horario
              </h2>
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
              <Clock3 size={14} />
              {time} · {appointments.length}{" "}
              {appointments.length === 1 ? "cita" : "citas"}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-2 overflow-y-auto p-5">
          {appointments.length === 0 ? (
            <div className="py-10 text-center">
              <CalendarDays
                size={28}
                className="mx-auto text-neutral-300"
              />
              <p className="mt-3 text-sm font-medium text-neutral-700">
                No hay citas en este horario
              </p>
            </div>
          ) : (
            appointments.map((appointment) => (
              <button
                key={appointment.id}
                onClick={() => onSelect(appointment)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-neutral-200 p-4 text-left transition hover:border-neutral-400 hover:bg-neutral-50"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">
                    {appointment.clientName}
                  </p>

                  <p className="mt-1 truncate text-xs text-neutral-500">
                    {appointment.services.join(" · ")}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    statusStyles[appointment.status]
                  }`}
                >
                  {statusLabels[appointment.status]}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="flex justify-end border-t border-neutral-100 p-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

