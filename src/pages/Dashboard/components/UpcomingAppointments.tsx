

import { useNavigate } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import type { DashboardAppointment } from "../../../services/dashboard.service";
import { dashboardTimeFormatter } from "../utils/dashboard.utils";

interface Props {
  appointments: DashboardAppointment[];
  loading: boolean;
}

export default function UpcomingAppointments({
  appointments,
  loading,
}: Props) {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-neutral-900">
            Próximas citas
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Las siguientes atenciones de hoy
          </p>
        </div>

        <button
          onClick={() => navigate("/agenda")}
          className="flex items-center gap-1 text-xs font-semibold text-neutral-600"
        >
          Ver agenda <ArrowRight size={14} />
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {loading ? (
          <p className="p-8 text-center text-sm text-neutral-400">
            Cargando citas...
          </p>
        ) : appointments.length === 0 ? (
          <div className="p-8 text-center">
            <CalendarDays
              size={26}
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
          appointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex items-start gap-3 border-b border-neutral-100 p-4 last:border-0"
            >
              <div className="min-w-14 rounded-xl bg-neutral-100 px-2 py-2 text-center">
                <p className="text-sm font-semibold text-neutral-900">
                  {dashboardTimeFormatter.format(
                    new Date(appointment.scheduledAt)
                  )}
                </p>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {appointment.client.name}
                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  {appointment.services
                    .map((item) => item.service.name)
                    .join(", ")}
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700">
                Programada
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

