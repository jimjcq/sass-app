

import { useEffect, useState } from "react";
import {
  X,
  Clock3,
  CalendarDays,
  Users,
  ChevronRight,
  WalletCards,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import type { AgendaAppointment } from "../types/agenda.types";
import { getClientAdvances } from "../../../services/advances.service";

interface Props {
  time: string;
  appointments: AgendaAppointment[];
  onClose: () => void;
  onSelect: (appointment: AgendaAppointment) => void;
}

interface AdvanceBalance {
  balance: number;
  error: boolean;
}

const statusLabels = {
  SCHEDULED: "Programada",
  CONFIRMED: "Confirmada",
  COMPLETED: "Completada",
  CANCELLED: "Cancelada",
  DECLINED: "No desea el servicio",
} as const;

const statusStyles = {
  SCHEDULED:
    "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-950/40 dark:text-blue-300",
  CONFIRMED:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-950/40 dark:text-emerald-300",
  COMPLETED:
    "bg-neutral-100 text-neutral-600 ring-neutral-500/10 dark:bg-neutral-800 dark:text-neutral-300",
  CANCELLED:
    "bg-neutral-100 text-neutral-500 ring-neutral-500/10 dark:bg-neutral-800 dark:text-neutral-400",
  DECLINED:
    "bg-red-50 text-red-700 ring-red-600/10 dark:bg-red-950/40 dark:text-red-300",
} as const;

export default function AppointmentGroupModal({
  time,
  appointments,
  onClose,
  onSelect,
}: Props) {
  const [advanceBalances, setAdvanceBalances] = useState<
    Record<string, AdvanceBalance>
  >({});

  // Consultar el saldo de adelantos de cada clienta.
  // Si una clienta tiene más de una cita en la lista,
  // se realiza una sola consulta.
  useEffect(() => {
    let cancelled = false;

    const clientIds = [
      ...new Set(appointments.map((appointment) => appointment.clientId)),
    ];

    setAdvanceBalances({});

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

  return (
    <AnimatePresence>
      <motion.div
        className="
          fixed inset-0 z-[60] flex items-end justify-center
          bg-neutral-950/40 p-0 backdrop-blur-[2px]
          sm:items-center sm:p-4
        "
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="appointment-group-title"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="
            flex max-h-[88dvh] w-full flex-col overflow-hidden
            rounded-t-3xl border border-neutral-200
            bg-white shadow-2xl
            dark:border-neutral-800 dark:bg-neutral-900
            sm:max-w-lg sm:rounded-2xl
          "
          onClick={(event) => event.stopPropagation()}
        >
          {/* Indicador móvil */}
          <div className="flex justify-center pt-2.5 sm:hidden">
            <div className="h-1 w-9 rounded-full bg-neutral-200 dark:bg-neutral-700" />
          </div>

          {/* Encabezado */}
          <div
            className="
              flex items-center justify-between gap-3
              border-b border-neutral-100 px-5 py-4
              dark:border-neutral-800
            "
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="
                  flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl bg-neutral-100 text-neutral-700
                  dark:bg-neutral-800 dark:text-neutral-200
                "
              >
                <CalendarDays size={19} />
              </div>

              <div className="min-w-0">
                <h2
                  id="appointment-group-title"
                  className="text-base font-bold text-neutral-950 dark:text-white"
                >
                  Citas del horario
                </h2>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Clock3 size={13} />
                    {time}
                  </span>

                  <span className="flex items-center gap-1">
                    <Users size={13} />
                    {appointments.length}{" "}
                    {appointments.length === 1 ? "cita" : "citas"}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="
                flex h-9 w-9 shrink-0 items-center justify-center
                rounded-xl text-neutral-400 transition-colors
                hover:bg-neutral-100 hover:text-neutral-900
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-neutral-400
                dark:hover:bg-neutral-800 dark:hover:text-white
              "
            >
              <X size={19} />
            </button>
          </div>

          {/* Contenido */}
          <div
            className="
              min-h-0 flex-1 space-y-2 overflow-y-auto
              overscroll-contain p-4 sm:p-5
            "
          >
            {appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 dark:bg-neutral-800">
                  <CalendarDays size={22} className="text-neutral-400" />
                </div>

                <p className="mt-3 text-sm font-semibold text-neutral-800 dark:text-neutral-200">
                  No hay citas en este horario
                </p>

                <p className="mt-1 text-xs text-neutral-400">
                  No se encontraron reservas para esta hora.
                </p>
              </div>
            ) : (
              appointments.map((appointment) => {
                const advance = advanceBalances[appointment.clientId];

                return (
                  <button
                    key={appointment.id}
                    type="button"
                    onClick={() => onSelect(appointment)}
                    className="
                      group flex w-full items-center justify-between gap-3
                      rounded-xl border border-neutral-200
                      bg-white p-3.5 text-left
                      transition-all duration-150
                      hover:border-neutral-300 hover:bg-neutral-50
                      active:scale-[0.99]
                      focus-visible:outline-none focus-visible:ring-2
                      focus-visible:ring-neutral-400
                      dark:border-neutral-800 dark:bg-neutral-900
                      dark:hover:border-neutral-700 dark:hover:bg-neutral-800/60
                    "
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
                        {appointment.clientName}
                      </p>

                      <p className="mt-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {appointment.services.join(" · ")}
                      </p>

                      {/* Saldo de adelantos */}
                      <div className="mt-2 flex items-center gap-1.5">
                        <WalletCards
                          size={13}
                          className="shrink-0 text-neutral-400"
                        />

                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                          Adelantos:
                        </span>

                        {advance ? (
                          advance.error ? (
                            <span className="text-[11px] text-neutral-400">
                              No disponible
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-200">
                              S/ {advance.balance.toFixed(2)}
                            </span>
                          )
                        ) : (
                          <span className="text-[11px] text-neutral-400">
                            Consultando...
                          </span>
                        )}
                      </div>

                      <span
                        className={`
                          mt-2 inline-flex items-center rounded-md
                          px-2 py-1 text-[10px] font-semibold
                          ring-1 ring-inset
                          ${statusStyles[appointment.status]}
                        `}
                      >
                        {statusLabels[appointment.status]}
                      </span>
                    </div>

                    <ChevronRight
                      size={18}
                      className="
                        shrink-0 text-neutral-300 transition-transform
                        group-hover:translate-x-0.5 group-hover:text-neutral-600
                        dark:group-hover:text-neutral-300
                      "
                    />
                  </button>
                );
              })
            )}
          </div>

          {/* Pie */}
          <div
            className="
              border-t border-neutral-100 bg-neutral-50/70
              px-5 py-3 pb-[calc(12px+env(safe-area-inset-bottom))]
              dark:border-neutral-800 dark:bg-neutral-900
              sm:pb-3
            "
          >
            <button
              type="button"
              onClick={onClose}
              className="
                w-full rounded-xl border border-neutral-200
                bg-white px-4 py-2.5 text-sm font-semibold
                text-neutral-700 transition-colors
                hover:bg-neutral-100
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-neutral-400
                dark:border-neutral-700 dark:bg-neutral-800
                dark:text-neutral-200 dark:hover:bg-neutral-700
              "
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

