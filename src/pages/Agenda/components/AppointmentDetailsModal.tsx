

import { useState } from "react";
import {
  X,
  Clock3,
  CheckCircle2,
  CalendarCheck,
  Ban,
  CircleX,
  Loader2,
} from "lucide-react";
import type {
  AgendaAppointment,
  AppointmentStatus,
} from "../types/agenda.types";

interface Props {
  appointment: AgendaAppointment;
  onClose: () => void;
  onStatusChange: (status: AppointmentStatus) => Promise<void>;
}

const TIME_ZONE = "America/Lima";

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("es-PE", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const statusLabels: Record<AppointmentStatus, string> = {
  SCHEDULED: "Programada",
  CONFIRMED: "Confirmada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  DECLINED: "No desea el servicio",
};

const statusStyles: Record<AppointmentStatus, string> = {
  SCHEDULED: "bg-blue-50 text-blue-700",
  CONFIRMED: "bg-emerald-50 text-emerald-700",
  COMPLETED: "bg-neutral-100 text-neutral-700",
  CANCELLED: "bg-red-50 text-red-700",
  DECLINED: "bg-amber-50 text-amber-700",
};

export default function AppointmentDetailsModal({
  appointment,
  onClose,
  onStatusChange,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const scheduledDate = new Date(appointment.scheduledAt);

  const isFinalStatus = ["COMPLETED", "CANCELLED", "DECLINED"].includes(
    appointment.status
  );

  const handleStatusChange = async (status: AppointmentStatus) => {
    if (saving || status === appointment.status) return;

    setSaving(true);
    setError("");

    try {
      await onStatusChange(status);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado de la cita."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-neutral-900">
              Gestionar cita
            </h3>

            <p className="mt-1 text-sm text-neutral-500">
              Información y acciones de la reserva
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100 disabled:opacity-50"
            aria-label="Cerrar detalle"
          >
            <X size={20} />
          </button>
        </div>

        {/* Acciones */}
        <div className="mt-6">
          <p className="mb-3 text-xs font-semibold text-neutral-400">
            ACCIONES
          </p>

          {appointment.status === "SCHEDULED" && (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleStatusChange("CONFIRMED")}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
            >
              <CalendarCheck size={18} />
              Confirmar cita
            </button>
          )}

          {!isFinalStatus && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => handleStatusChange("COMPLETED")}
                className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                Completar
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleStatusChange("DECLINED")}
                className="flex items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                <Ban size={17} />
                No desea servicio
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleStatusChange("CANCELLED")}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                <CircleX size={17} />
                Cancelar cita
              </button>
            </div>
          )}

          {saving && (
            <div className="mt-3 flex items-center justify-center gap-2 text-sm text-neutral-500">
              <Loader2 size={16} className="animate-spin" />
              Actualizando cita...
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="my-6 border-t border-neutral-100" />

        {/* Información */}
        <div className="space-y-5">
          <div>
            <p className="text-xs font-medium text-neutral-400">
              CLIENTA
            </p>

            <p className="mt-1 font-semibold text-neutral-900">
              {appointment.clientName}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-neutral-100">
              <Clock3 size={18} className="text-neutral-600" />
            </div>

            <div>
              <p className="text-xs text-neutral-400">
                Fecha y hora
              </p>

              <p className="mt-1 font-medium text-neutral-900">
                {dateFormatter.format(scheduledDate)}
                {" · "}
                {timeFormatter.format(scheduledDate)}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-neutral-400">
              SERVICIOS
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              {appointment.services.map((service, index) => (
                <span
                  key={`${service}-${index}`}
                  className="rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-700"
                >
                  {service}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-neutral-400">
              ESTADO ACTUAL
            </p>

            <span
              className={`mt-2 inline-flex rounded-lg px-3 py-2 text-sm font-semibold ${
                statusStyles[appointment.status]
              }`}
            >
              {statusLabels[appointment.status]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

