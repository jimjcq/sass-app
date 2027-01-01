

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
  CalendarDays,
  UserRound,
  Sparkles,
  MessageCircle,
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
  SCHEDULED: "bg-blue-50 text-blue-700 ring-blue-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  COMPLETED: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  CANCELLED: "bg-red-50 text-red-700 ring-red-200",
  DECLINED: "bg-amber-50 text-amber-700 ring-amber-200",
};

const actionBase =
  "flex min-h-[68px] items-center gap-3 rounded-xl border p-3 text-left transition-all duration-150 hover:shadow-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

export default function AppointmentDetailsModal({
  appointment,
  onClose,
  onStatusChange,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [advanceInfo, setAdvanceInfo] =
    useState<AdvanceInfo | null>(null);

  const [showClientDataModal, setShowClientDataModal] =
    useState(false);

  const navigate = useNavigate();

  const scheduledDate = new Date(appointment.scheduledAt);

  // Acceso rápido a WhatsApp.
  const whatsappNumber = appointment.clientPhone?.replace(/\D/g, "");

  const whatsappUsername = appointment.clientUsername
    ?.trim()
    .replace(/^@/, "");

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}`
    : whatsappUsername
      ? `https://wa.me/${whatsappUsername}`
      : null;

  const isFinalStatus = [
    "COMPLETED",
    "CANCELLED",
    "DECLINED",
  ].includes(appointment.status);

  // Consultar saldo de adelantos de la clienta.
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

  // Actualizar estado de la cita.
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

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-950/55 p-3 backdrop-blur-[3px] sm:p-5"
        onClick={onClose}
      >
        <div
          className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl sm:max-h-[calc(100dvh-2.5rem)] sm:rounded-3xl"
          onClick={(event) => event.stopPropagation()}
        >
          {/* Cabecera */}
          <div className="relative shrink-0 border-b border-neutral-100 px-5 pb-4 pt-5 sm:px-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-700">
                  <UserRound size={21} />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
                    Gestionar cita
                  </p>

                  <h2 className="mt-1 whitespace-normal break-words text-lg font-bold leading-6 text-neutral-900">
                    {appointment.clientName}
                  </h2>

                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset ${
                      statusStyles[appointment.status]
                    }`}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {statusLabels[appointment.status]}
                  </span>
                </div>
              </div>

              {/* Accesos rápidos */}
              <div className="flex shrink-0 items-center gap-1.5">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir chat de WhatsApp"
                    aria-label="Abrir chat de WhatsApp"
                    className="flex size-9 items-center justify-center rounded-xl text-emerald-600 transition hover:bg-emerald-50 active:scale-95 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
                  >
                    <MessageCircle size={17} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving}
                  className="shrink-0 rounded-xl p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700 disabled:opacity-50"
                  aria-label="Cerrar detalle"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Contenido */}
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            {/* Fecha y hora */}
            <section className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                <CalendarDays size={21} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-500">
                  Fecha de la cita
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-neutral-900">
                  {dateFormatter.format(scheduledDate)}
                </p>

                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-neutral-500">
                  <Clock3 size={13} />
                  {timeFormatter.format(scheduledDate)}
                </p>
              </div>
            </section>

            {/* Servicios */}
            <section>
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  Servicios reservados
                </h3>

                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-500">
                  {appointment.services.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {appointment.services.map((service, index) => (
                  <span
                    key={`${service}-${index}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700"
                  >
                    <Sparkles size={13} className="text-neutral-400" />
                    {service}
                  </span>
                ))}

                {appointment.services.length === 0 && (
                  <p className="text-xs text-neutral-400">
                    No hay servicios registrados.
                  </p>
                )}
              </div>
            </section>

            {/* Adelantos */}
            <section className="flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-neutral-600 shadow-sm">
                  <WalletCards size={19} />
                </div>

                <div>
                  <p className="text-xs font-semibold text-neutral-800">
                    Saldo de adelantos
                  </p>

                  <p className="mt-0.5 text-[11px] text-neutral-400">
                    Disponible para esta clienta
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                {currentAdvance ? (
                  currentAdvance.error ? (
                    <span className="text-xs font-medium text-red-500">
                      No disponible
                    </span>
                  ) : (
                    <p className="text-lg font-bold tabular-nums text-neutral-900">
                      S/ {currentAdvance.balance.toFixed(2)}
                    </p>
                  )
                ) : (
                  <Loader2
                    size={17}
                    className="animate-spin text-neutral-400"
                  />
                )}
              </div>
            </section>

            {/* Acciones */}
            {!isFinalStatus && (
              <section>
                <div className="mb-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Acciones de la cita
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={
                      saving ||
                      appointment.status === "CONFIRMED"
                    }
                    onClick={() =>
                      handleStatusChange("CONFIRMED")
                    }
                    className={`${actionBase} border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100`}
                  >
                    <CalendarCheck size={19} />

                    <span className="text-xs font-semibold">
                      Confirmar cita
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("COMPLETED")
                    }
                    className={`${actionBase} border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50`}
                  >
                    <CheckCircle2 size={19} />

                    <span className="text-xs font-semibold">
                      Completar
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("DECLINED")
                    }
                    className={`${actionBase} border-amber-200 bg-amber-50/60 text-amber-700 hover:bg-amber-50`}
                  >
                    <Ban size={19} />

                    <span className="text-xs font-semibold">
                      No desea servicio
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleStatusChange("CANCELLED")
                    }
                    className={`${actionBase} border-red-200 bg-red-50/60 text-red-600 hover:bg-red-50`}
                  >
                    <CircleX size={19} />

                    <span className="text-xs font-semibold">
                      Cancelar cita
                    </span>
                  </button>
                </div>
              </section>
            )}

            {/* Estado de guardado */}
            {saving && (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-neutral-50 py-3 text-xs font-medium text-neutral-500">
                <Loader2 size={15} className="animate-spin" />
                Actualizando cita...
              </div>
            )}

            {/* Error */}
            {error && (
              <p className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </div>

          {/* Pie de acciones */}
          <div className="shrink-0 border-t border-neutral-100 bg-white p-4 sm:px-6">
            <button
              type="button"
              onClick={() => setShowClientDataModal(true)}
              disabled={saving}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-50"
            >
              <ReceiptText size={18} />
              Generar boleta
            </button>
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

