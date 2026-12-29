

import { useEffect, useState } from "react";
import {
  X,
  Clock3,
  CheckCircle2,
  CalendarCheck,
  Ban,
  CircleX,
  Loader2,
  WalletCards,
  ReceiptText,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import type {
  AgendaAppointment,
  AppointmentStatus,
} from "../types/agenda.types";

import { getClientAdvances } from "../../../services/advances.service";
import ConsultClientDataModal from "./ConsultClientDataModal";

interface Props {
  appointment: AgendaAppointment;
  onClose: () => void;
  onStatusChange: (status: AppointmentStatus) => Promise<void>;
}

interface AdvanceInfo {
  clientId: string;
  balance: number;
  error?: boolean;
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
  const [advanceInfo, setAdvanceInfo] =
    useState<AdvanceInfo | null>(null);
const navigate = useNavigate();
  const [showClientDataModal, setShowClientDataModal] =
    useState(false);

  const scheduledDate = new Date(appointment.scheduledAt);

  const isFinalStatus = [
    "COMPLETED",
    "CANCELLED",
    "DECLINED",
  ].includes(appointment.status);

  // Consultar saldo de adelantos de la clienta
  useEffect(() => {
    let cancelled = false;

    getClientAdvances(appointment.clientId)
      .then((account) => {
        if (cancelled) return;

        setAdvanceInfo({
          clientId: appointment.clientId,
          balance: Number(account.balance),
        });
      })
      .catch(() => {
        if (cancelled) return;

        setAdvanceInfo({
          clientId: appointment.clientId,
          balance: 0,
          error: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [appointment.clientId]);

  const currentAdvance =
    advanceInfo?.clientId === appointment.clientId
      ? advanceInfo
      : null;

  // Actualizar estado de la cita
  const handleStatusChange = async (
    status: AppointmentStatus
  ) => {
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

  const actionBase =
    "flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-xl border p-3 text-center transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-4"
        onClick={onClose}
      >
        <div
          className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-4 py-3 sm:px-5">
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-neutral-900">
                Gestionar cita
              </h3>

              <p className="mt-0.5 text-xs text-neutral-500">
                Información y acciones de la reserva
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="ml-3 rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
              aria-label="Cerrar detalle"
            >
              <X size={20} />
            </button>
          </div>

          {/* Contenido */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
            {/* Acciones */}
            {!isFinalStatus && (
              <section>
                <p className="mb-2.5 text-[11px] font-semibold tracking-wider text-neutral-400">
                  ACCIONES
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={
                      saving ||
                      appointment.status === "CONFIRMED"
                    }
                    onClick={() =>
                      handleStatusChange("CONFIRMED")
                    }
                    className={`${actionBase} border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700`}
                  >
                    <CalendarCheck size={23} />

                    <span className="text-sm font-semibold">
                      {appointment.status === "CONFIRMED"
                        ? "Cita confirmada"
                        : "Confirmar cita"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("COMPLETED")
                    }
                    className={`${actionBase} border-neutral-200 text-neutral-700 hover:bg-neutral-50`}
                  >
                    <CheckCircle2 size={23} />

                    <span className="text-sm font-semibold">
                      Completar
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("DECLINED")
                    }
                    className={`${actionBase} border-neutral-200 text-neutral-700 hover:bg-neutral-50`}
                  >
                    <Ban size={23} />

                    <span className="text-sm font-semibold">
                      No desea servicio
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("CANCELLED")
                    }
                    className={`${actionBase} border-red-200 text-red-600 hover:bg-red-50`}
                  >
                    <CircleX size={23} />

                    <span className="text-sm font-semibold">
                      Cancelar cita
                    </span>
                  </button>
                </div>
              </section>
            )}

            {/* Estado de guardado */}
            {saving && (
              <div className="mt-3 flex items-center justify-center gap-2 text-xs text-neutral-500">
                <Loader2
                  size={15}
                  className="animate-spin"
                />
                Actualizando cita...
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Generar boleta */}
            <button
              type="button"
              onClick={() => setShowClientDataModal(true)}
              disabled={saving}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-50"
            >
              <ReceiptText size={18} />
              Generar boleta
            </button>

            <div className="my-4 border-t border-neutral-100" />

            {/* Información */}
            <div className="space-y-4">
              {/* Clienta */}
              <section>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-400">
                  CLIENTA
                </p>

                <p className="mt-1 text-lg font-semibold text-neutral-900">
                  {appointment.clientName}
                </p>

                {/* Saldo de adelantos */}
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-neutral-50 px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <WalletCards
                      size={16}
                      className="shrink-0 text-neutral-500"
                    />

                    <span className="text-xs text-neutral-600">
                      Saldo de adelantos
                    </span>
                  </div>

                  {currentAdvance ? (
                    currentAdvance.error ? (
                      <span className="text-xs text-red-500">
                        No disponible
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-neutral-800">
                        S/ {currentAdvance.balance.toFixed(2)}
                      </span>
                    )
                  ) : (
                    <span className="text-xs text-neutral-400">
                      Consultando...
                    </span>
                  )}
                </div>
              </section>

              {/* Fecha y hora */}
              <section className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                  <Clock3
                    size={19}
                    className="text-neutral-600"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-neutral-400">
                    Fecha y hora
                  </p>

                  <p className="mt-0.5 text-sm font-semibold leading-5 text-neutral-900">
                    {dateFormatter.format(scheduledDate)}
                    {" · "}
                    {timeFormatter.format(scheduledDate)}
                  </p>
                </div>
              </section>

              {/* Servicios */}
              <section>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-400">
                  SERVICIOS
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {appointment.services.map(
                    (service, index) => (
                      <span
                        key={`${service}-${index}`}
                        className="rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-700"
                      >
                        {service}
                      </span>
                    )
                  )}
                </div>
              </section>

              {/* Estado */}
              <section>
                <p className="text-[11px] font-semibold tracking-wider text-neutral-400">
                  ESTADO ACTUAL
                </p>

                <span
                  className={`mt-2 inline-flex rounded-lg px-3 py-1.5 text-sm font-semibold ${
                    statusStyles[appointment.status]
                  }`}
                >
                  {statusLabels[appointment.status]}
                </span>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Modal para completar datos de la clienta */}
      {showClientDataModal && (
        <ConsultClientDataModal
          clientId={appointment.clientId}
          clientName={appointment.clientName}
          clientDni={appointment.clientDni}
          clientPhone={appointment.clientPhone}
          onClose={() => setShowClientDataModal(false)}
onContinue={() => {
  navigate("/ventas/nueva", {
    state: {
      clientId: appointment.clientId,
      serviceIds: appointment.serviceItems.map(
        (service) => service.id
      ),
    },
  });
}}
        />
      )}
    </>
  );
}

