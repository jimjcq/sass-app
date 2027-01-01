

import { useEffect, useState } from "react";
import {
  Clock3,
  CalendarDays,
  Plus,
  ChevronRight,
  WalletCards,
  MessageCircle,
  AtSign,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";

import type { AgendaAppointment } from "../types/agenda.types";
import { getClientAdvances } from "../../../services/advances.service";

interface Props {
  appointments: AgendaAppointment[];
  onSelect: (appointment: AgendaAppointment) => void;
  onSelectGroup: (
    time: string,
    appointments: AgendaAppointment[]
  ) => void;
  onCreate: (time: string) => void;
}

interface AdvanceBalance {
  balance: number;
  error: boolean;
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
  SCHEDULED: {
    label: "Programada",
    badge: "bg-blue-50 text-blue-700 ring-blue-200",
    dot: "bg-blue-500",
    border: "border-l-blue-500",
  },
  CONFIRMED: {
    label: "Confirmada",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    border: "border-l-emerald-500",
  },
  COMPLETED: {
    label: "Completada",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-600",
    border: "border-l-emerald-600",
  },
  CANCELLED: {
    label: "Cancelada",
    badge: "bg-neutral-100 text-neutral-500 ring-neutral-200",
    dot: "bg-neutral-400",
    border: "border-l-neutral-400",
  },
  DECLINED: {
    label: "No desea servicio",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    border: "border-l-rose-500",
  },
} as const;

const serviceColors = [
  "bg-violet-50 text-violet-700",
  "bg-pink-50 text-pink-700",
  "bg-amber-50 text-amber-700",
  "bg-teal-50 text-teal-700",
];

function AppointmentCard({
  appointment,
  onClick,
  advance,
}: {
  appointment: AgendaAppointment;
  onClick: () => void;
  advance?: AdvanceBalance;
}) {
  const time = getAppointmentTime(appointment.scheduledAt);
  const status = statusStyles[appointment.status];

  // Priorizar número telefónico.
  const whatsappNumber = appointment.clientPhone
    ?.replace(/\D/g, "");

  // Si no hay número, utilizar username.
  const whatsappUsername = appointment.clientUsername
    ?.trim()
    .replace(/^@+/, "")
    .trim();

  // Prioridad: teléfono > username.
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}`
    : whatsappUsername
      ? `https://wa.me/${whatsappUsername}`
      : null;

  // Texto sutil que aparecerá junto a WhatsApp.
  const contactLabel = whatsappNumber
    ? appointment.clientPhone?.trim()
    : whatsappUsername
      ? `@${whatsappUsername}`
      : null;

  const hasPhone = Boolean(whatsappNumber);

  return (
    <div
      className={`
        group relative w-full min-w-0 overflow-hidden
        rounded-xl border border-neutral-200
        border-l-[3px] ${status.border}
        bg-white p-3 pb-9 text-left
        transition-all duration-150
        hover:border-neutral-300 hover:shadow-md
        dark:border-neutral-800 dark:bg-neutral-900
        dark:hover:border-neutral-700
      `}
    >
      {/* Contenido de la cita */}
      <button
        type="button"
        onClick={onClick}
        className="block w-full min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        {/* Nombre completo */}
        <div className="min-w-0">
          <p className="whitespace-normal break-words text-[14px] font-bold leading-5 text-neutral-900 dark:text-white">
            {appointment.clientName}
          </p>
        </div>

        {/* Estado y hora */}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${status.badge}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
            />
            {status.label}
          </span>

          {time && (
            <span className="inline-flex items-center gap-1 text-[11px] font-medium tabular-nums text-neutral-500">
              <Clock3 size={12} />
              {time}
            </span>
          )}
        </div>

        {/* Servicios */}
        {appointment.services.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {appointment.services.map((service, index) => (
              <span
                key={`${appointment.id}-${index}`}
                className={`max-w-full whitespace-normal break-words rounded-md px-2 py-1 text-[10px] font-medium leading-4 ${
                  serviceColors[index % serviceColors.length]
                }`}
              >
                {service}
              </span>
            ))}
          </div>
        )}

        {/* Adelantos */}
        <div className="mt-2.5 flex items-center gap-1.5 border-t border-neutral-100 pt-2 dark:border-neutral-800">
          <WalletCards
            size={13}
            className="shrink-0 text-neutral-400"
          />

          <span className="text-[10px] text-neutral-500">
            Adelantos
          </span>

          {advance ? (
            advance.error ? (
              <span className="text-[10px] text-neutral-400">
                No disponible
              </span>
            ) : (
              <span className="text-[11px] font-semibold text-neutral-800 dark:text-neutral-200">
                S/ {advance.balance.toFixed(2)}
              </span>
            )
          ) : (
            <span className="text-[10px] text-neutral-400">
              Consultando...
            </span>
          )}
        </div>
      </button>

      {/* Contacto WhatsApp y dato del cliente */}
      {whatsappUrl && (
        <div className="absolute bottom-2 right-2 flex max-w-[calc(100%-16px)] items-center justify-end gap-2">
          {contactLabel && (
            <span
              className="inline-flex min-w-0 items-center gap-1 truncate text-[9px] font-medium text-neutral-400 dark:text-neutral-500"
              title={contactLabel}
            >
              {hasPhone ? (
                <Phone size={10} className="shrink-0" />
              ) : (
                <AtSign size={10} className="shrink-0" />
              )}

              <span className="truncate">
                {contactLabel}
              </span>
            </span>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => event.stopPropagation()}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-emerald-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950/40"
            title="Abrir chat de WhatsApp"
          >
            <MessageCircle size={12} />
            WhatsApp
          </a>
        </div>
      )}
    </div>
  );
}

export default function DayTimeline({
  appointments,
  onSelect,
  onSelectGroup,
  onCreate,
}: Props) {
  const [advanceBalances, setAdvanceBalances] = useState<
    Record<string, AdvanceBalance>
  >({});

  // Consultar una sola vez por clienta.
  useEffect(() => {
    let cancelled = false;

    const clientIds = [
      ...new Set(
        appointments.map((appointment) => appointment.clientId)
      ),
    ];

    const loadBalances = async () => {
      const results = await Promise.all(
        clientIds.map(async (clientId) => {
          try {
            const account = await getClientAdvances(clientId);

            return {
              clientId,
              data: {
                balance: Number(account.balance),
                error: false,
              },
            };
          } catch {
            return {
              clientId,
              data: {
                balance: 0,
                error: true,
              },
            };
          }
        })
      );

      if (cancelled) return;

      const balances: Record<string, AdvanceBalance> = {};

      results.forEach(({ clientId, data }) => {
        balances[clientId] = data;
      });

      setAdvanceBalances(balances);
    };

    if (clientIds.length > 0) {
      loadBalances();
    }

    return () => {
      cancelled = true;
    };
  }, [appointments]);

  const grouped = appointments.reduce<
    Record<string, AgendaAppointment[]>
  >((groups, appointment) => {
    const time = getAppointmentTime(appointment.scheduledAt);

    if (!time) return groups;

    if (!groups[time]) groups[time] = [];

    groups[time].push(appointment);

    return groups;
  }, {});

  const hours = Object.keys(grouped).sort();

  if (hours.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-14 text-center dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
          <CalendarDays size={25} />
        </div>

        <h3 className="mt-4 text-base font-semibold text-neutral-900 dark:text-white">
          Tu día está libre
        </h3>

        <p className="mt-1 max-w-xs text-sm text-neutral-500">
          Todavía no tienes citas programadas para este día.
        </p>

        <button
          type="button"
          onClick={() => onCreate("09:00")}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:bg-neutral-800 active:scale-[0.98] dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
        >
          <Plus size={17} />
          Crear primera cita
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
      {hours.map((hour, index) => {
        const items = [...grouped[hour]].sort(
          (a, b) =>
            new Date(a.scheduledAt).getTime() -
            new Date(b.scheduledAt).getTime()
        );

        const visible = items.slice(0, 3);
        const remaining = items.length - visible.length;

        return (
          <motion.div
            key={hour}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.2,
              delay: Math.min(index * 0.025, 0.15),
              ease: [0.22, 1, 0.36, 1],
            }}
            className="grid grid-cols-[64px_minmax(0,1fr)] border-b border-neutral-100 last:border-b-0 dark:border-neutral-800 sm:grid-cols-[76px_minmax(0,1fr)]"
          >
            {/* Hora */}
            <div className="flex flex-col items-center border-r border-neutral-100 px-1 py-4 dark:border-neutral-800 sm:px-3">
              <span className="text-sm font-bold tabular-nums text-neutral-800 dark:text-neutral-200">
                {hour}
              </span>

              <span className="mt-1 text-[10px] text-neutral-400">
                Hora
              </span>
            </div>

            {/* Citas */}
            <div className="min-w-0 p-2.5 sm:p-3">
              <div className="grid grid-cols-1 gap-2 xl:grid-cols-2">
                {visible.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    advance={advanceBalances[appointment.clientId]}
                    onClick={() => onSelect(appointment)}
                  />
                ))}

                {remaining > 0 && (
                  <button
                    type="button"
                    onClick={() => onSelectGroup(hour, items)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-dashed border-blue-200 bg-blue-50/60 text-xs font-semibold text-blue-700 transition hover:bg-blue-50 active:scale-[0.99] dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-300"
                  >
                    Ver {remaining} citas más
                    <ChevronRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

