
import { useEffect, useMemo, useState } from "react";
import { X, Clock3, CalendarDays, RefreshCw } from "lucide-react";

import AgendaHeader from "./components/AgendaHeader";
import AgendaToolbar, {
  type AgendaView,
} from "./components/AgendaToolbar";
import DayTimeline from "./components/DayTimeline";
import MonthCalendar from "./components/MonthCalendar";
import AppointmentGroupModal from "./components/AppointmentGroupModal";
import AppointmentFormModal from "./components/AppointmentFormModal";
import type { AgendaAppointment } from "./types/agenda.types";
import { getAppointments } from "../../services/appointments.service";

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

const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});

function getDateKey(date: Date) {
  return dateKeyFormatter.format(date);
}

// Arequipa utiliza UTC-5.
// El backend recibe y devuelve fechas UTC.
function getDateRange(date: Date, view: AgendaView) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  if (view === "day") {
    return {
      from: new Date(Date.UTC(year, month, day, 5, 0, 0)),
      to: new Date(Date.UTC(year, month, day + 1, 5, 0, 0)),
    };
  }

  return {
    from: new Date(Date.UTC(year, month, 1, 5, 0, 0)),
    to: new Date(Date.UTC(year, month + 1, 1, 5, 0, 0)),
  };
}

export default function AgendaPage() {
  const [view, setView] = useState<AgendaView>("day");
  const [date, setDate] = useState(new Date());

  const [appointments, setAppointments] = useState<AgendaAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAppointment, setSelectedAppointment] =
    useState<AgendaAppointment | null>(null);

  const [selectedGroup, setSelectedGroup] = useState<{
    time: string;
    appointments: AgendaAppointment[];
  } | null>(null);

  const [createTime, setCreateTime] = useState<string | null>(null);

  // Consultar citas reales según el día o mes seleccionado.
  useEffect(() => {
    let cancelled = false;

    const loadAppointments = async () => {
      try {
        setLoading(true);
        setError(null);

        const range = getDateRange(date, view);

        const result = await getAppointments({
          from: range.from.toISOString(),
          to: range.to.toISOString(),
          limit: 200,
        });

        if (cancelled) return;

        const mappedAppointments: AgendaAppointment[] =
          result.appointments.map((appointment) => ({
            id: appointment.id,
            clientName: appointment.client.name,
            services: appointment.services.map(
              (item) => item.service.name
            ),
            scheduledAt: appointment.scheduledAt,
            status: appointment.status,
          }));

        setAppointments(mappedAppointments);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las citas."
        );

        setAppointments([]);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadAppointments();

    return () => {
      cancelled = true;
    };
  }, [date, view]);

  const dayAppointments = useMemo(() => {
    const selectedDateKey = getDateKey(date);

    return appointments.filter(
      (appointment) =>
        getDateKey(new Date(appointment.scheduledAt)) ===
        selectedDateKey
    );
  }, [appointments, date]);

  const openCreate = (time = "09:00") => {
    setCreateTime(time);
  };

  const closeAppointmentDetails = () => {
    setSelectedAppointment(null);
  };

  const closeGroup = () => {
    setSelectedGroup(null);
  };

  const handleSelectFromGroup = (
    appointment: AgendaAppointment
  ) => {
    setSelectedGroup(null);
    setSelectedAppointment(appointment);
  };

  const reloadAppointments = () => {
    // Cambiar la referencia de la fecha provoca una nueva consulta.
    setDate((current) => new Date(current));
  };

  return (
    <main className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <AgendaHeader onCreate={() => openCreate()} />

        <AgendaToolbar
          view={view}
          date={date}
          onViewChange={setView}
          onDateChange={setDate}
        />

        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={reloadAppointments}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              <RefreshCw size={15} />
              Reintentar
            </button>
          </div>
        )}

        {view === "day" ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-neutral-900">
                  Citas del día
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  {dateFormatter.format(date)} ·{" "}
                  {loading
                    ? "Cargando citas..."
                    : `${dayAppointments.length} ${
                        dayAppointments.length === 1
                          ? "cita registrada"
                          : "citas registradas"
                      }`}
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-64 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                <div className="flex items-center gap-3 text-sm text-neutral-500">
                  <RefreshCw
                    size={18}
                    className="animate-spin"
                  />
                  Cargando agenda...
                </div>
              </div>
            ) : (
              <DayTimeline
                appointments={dayAppointments}
                onSelect={setSelectedAppointment}
                onSelectGroup={(time, groupAppointments) =>
                  setSelectedGroup({
                    time,
                    appointments: groupAppointments,
                  })
                }
                onCreate={openCreate}
              />
            )}
          </section>
        ) : loading ? (
          <div className="flex min-h-64 items-center justify-center rounded-xl border border-neutral-200 bg-white">
            <div className="flex items-center gap-3 text-sm text-neutral-500">
              <RefreshCw size={18} className="animate-spin" />
              Cargando calendario...
            </div>
          </div>
        ) : (
          <MonthCalendar
            date={date}
            appointments={appointments}
            onDateChange={setDate}
            onSelectDay={(selectedDate) => {
              setDate(selectedDate);
              setView("day");
            }}
          />
        )}

        {selectedGroup && (
          <AppointmentGroupModal
            time={selectedGroup.time}
            appointments={selectedGroup.appointments}
            onClose={closeGroup}
            onSelect={handleSelectFromGroup}
          />
        )}

        {selectedAppointment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={closeAppointmentDetails}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-neutral-900">
                    Detalle de la cita
                  </h3>

                  <p className="mt-1 text-sm text-neutral-500">
                    Información de la reserva
                  </p>
                </div>

                <button
                  onClick={closeAppointmentDetails}
                  className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
                  aria-label="Cerrar detalle"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="mt-6 space-y-5">
                <div>
                  <p className="text-xs font-medium text-neutral-400">
                    CLIENTA
                  </p>

                  <p className="mt-1 font-semibold text-neutral-900">
                    {selectedAppointment.clientName}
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
                      {dateFormatter.format(
                        new Date(selectedAppointment.scheduledAt)
                      )}{" "}
                      ·{" "}
                      {timeFormatter.format(
                        new Date(selectedAppointment.scheduledAt)
                      )}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-neutral-400">
                    SERVICIOS
                  </p>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedAppointment.services.map(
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
                </div>

                <div>
                  <p className="text-xs font-medium text-neutral-400">
                    ESTADO
                  </p>

                  <p className="mt-1 text-sm font-medium text-neutral-800">
                    {{
                      SCHEDULED: "Programada",
                      COMPLETED: "Completada",
                      CANCELLED: "Cancelada",
                      DECLINED: "Rechazada",
                    }[selectedAppointment.status]}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

{createTime && (
  <AppointmentFormModal
    date={date}
    initialTime={createTime}
    onClose={() => setCreateTime(null)}
    onCreated={() => {
      setCreateTime(null);
      reloadAppointments();
    }}
  />
)}
      </div>
    </main>
  );
}
