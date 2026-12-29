

import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";

import type { DashboardAppointment } from "../../../services/dashboard.service";
import { dashboardTimeFormatter } from "../utils/dashboard.utils";

interface Props {
  appointments: DashboardAppointment[];
  loading: boolean;
  onSelectAppointment: (appointment: DashboardAppointment) => void;
}

export default function UpcomingAppointments({
  appointments,
  loading,
  onSelectAppointment,
}: Props) {
  const navigate = useNavigate();

  return (
    <section className="w-full min-w-0 max-w-full">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-neutral-900 sm:text-base">
            Próximas citas
          </h2>

          <p className="mt-1 text-xs text-neutral-500">
            Las siguientes atenciones de hoy
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/agenda")}
          className="flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-neutral-600 transition hover:text-neutral-900"
        >
          Ver agenda
          <ArrowRight size={14} />
        </button>
      </div>

      <div className="w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-neutral-200 bg-white sm:rounded-2xl">
        {loading ? (
          <p className="p-6 text-center text-sm text-neutral-400">
            Cargando citas...
          </p>
        ) : appointments.length === 0 ? (
          <div className="p-7 text-center">
            <CalendarDays
              size={24}
              className="mx-auto mb-2 text-neutral-300"
            />

            <p className="text-sm font-medium text-neutral-700">
              No tienes próximas citas
            </p>

            <p className="mt-1 text-xs text-neutral-400">
              Las nuevas reservas aparecerán aquí.
            </p>
          </div>
        ) : (
          <div className="w-full min-w-0 divide-y divide-neutral-100">
            {appointments.map((appointment) => (
              <button
                key={appointment.id}
                type="button"
                onClick={() => onSelectAppointment(appointment)}
                className="flex w-full min-w-0 items-center gap-2 p-3 text-left transition hover:bg-neutral-50 active:bg-neutral-100 sm:gap-3 sm:p-4"
              >
                {/* Hora */}
                <div className="flex w-[58px] shrink-0 items-center justify-center rounded-lg bg-neutral-100 px-1.5 py-2">
                  <p className="text-xs font-semibold tabular-nums text-neutral-800">
                    {dashboardTimeFormatter.format(
                      new Date(appointment.scheduledAt)
                    )}
                  </p>
                </div>

                {/* Información del cliente */}
                <div className="min-w-0 flex-1">
                  <p className="whitespace-normal break-words text-xs font-semibold leading-4 text-neutral-900 sm:text-sm">
                    {appointment.client.name}
                  </p>

                  <p className="mt-1 line-clamp-2 break-words text-[11px] leading-4 text-neutral-500 sm:text-xs">
                    {appointment.services
                      .map((item) => item.service.name)
                      .join(", ")}
                  </p>
                </div>

                {/* Estado */}
                <span className="shrink-0 rounded-full bg-blue-50 px-1.5 py-1 text-[9px] font-semibold text-blue-700 sm:px-2 sm:text-[10px]">
                  Programada
                </span>

                <ArrowRight
                  size={15}
                  className="shrink-0 text-neutral-400"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

