

import { useEffect, useMemo, useState } from "react";
import { X, Clock3, RefreshCw } from "lucide-react";

import AgendaHeader from "./components/AgendaHeader";
import AgendaToolbar, {
  type AgendaView,
} from "./components/AgendaToolbar";
import DayTimeline from "./components/DayTimeline";
import MonthCalendar from "./components/MonthCalendar";
import AppointmentGroupModal from "./components/AppointmentGroupModal";
import AppointmentFlowModal from "./components/appointments/AppointmentFlowModal";
import AgendaWeekView from "./components/AgendaWeekView";
import type { AgendaAppointment } from "./types/agenda.types";
import { getAppointments } from "../../services/appointments.service";
import FloatingActionButton from "../../components/FloatingActionButton";
import { CalendarPlus } from "lucide-react";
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

const datePartsFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: TIME_ZONE,
});

function getLimaDateParts(date: Date) {
  const parts = datePartsFormatter.formatToParts(date);

  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const day = Number(parts.find((part) => part.type === "day")?.value);

  return { year, month, day };
}

function getDateKey(date: Date) {
  const { year, month, day } = getLimaDateParts(date);

  return [
    year,
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

// Perú utiliza UTC-5.
// El backend recibe y devuelve fechas UTC.
function getDateRange(date: Date, view: AgendaView) {
  const { year, month, day } = getLimaDateParts(date);

  // Vista diaria
  if (view === "day") {
    return {
      from: new Date(Date.UTC(year, month - 1, day, 5)),
      to: new Date(Date.UTC(year, month - 1, day + 1, 5)),
    };
  }

  // Vista semanal: lunes a domingo
  if (view === "week") {
    const selectedDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    const weekday = selectedDate.getUTCDay();
    const daysSinceMonday = weekday === 0 ? 6 : weekday - 1;

    const monday = new Date(selectedDate);
    monday.setUTCDate(monday.getUTCDate() - daysSinceMonday);

    const nextMonday = new Date(monday);
    nextMonday.setUTCDate(nextMonday.getUTCDate() + 7);

    return {
      from: new Date(
        Date.UTC(
          monday.getUTCFullYear(),
          monday.getUTCMonth(),
          monday.getUTCDate(),
          5
        )
      ),
      to: new Date(
        Date.UTC(
          nextMonday.getUTCFullYear(),
          nextMonday.getUTCMonth(),
          nextMonday.getUTCDate(),
          5
        )
      ),
    };
  }

  // Vista mensual
  return {
    from: new Date(Date.UTC(year, month - 1, 1, 5)),
    to: new Date(Date.UTC(year, month, 1, 5)),
  };
}

type LoadedQuery = {
  date: Date;
  view: AgendaView;
};

export default function AgendaPage() {
  const [view, setView] = useState<AgendaView>("day");
  const [date, setDate] = useState(new Date());

  const [appointments, setAppointments] = useState<AgendaAppointment[]>([]);

  // loading: primera carga.
  // isFetching: cualquier consulta posterior.
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Última consulta que terminó correctamente.
  // Permite mantener visible la agenda anterior durante una actualización.
  const [loadedQuery, setLoadedQuery] = useState<LoadedQuery | null>(null);

  // Permite volver a consultar sin modificar artificialmente la fecha.
  const [reloadVersion, setReloadVersion] = useState(0);

  const [selectedAppointment, setSelectedAppointment] =
    useState<AgendaAppointment | null>(null);

  const [selectedGroup, setSelectedGroup] = useState<{
    time: string;
    appointments: AgendaAppointment[];
  } | null>(null);

  const [createTime, setCreateTime] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadAppointments = async () => {
      setIsFetching(true);
      setError(null);

      const range = getDateRange(date, view);

      try {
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

        setLoadedQuery({
          date,
          view,
        });
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las citas."
        );

        // No vaciamos appointments.
        // Conservamos los últimos datos disponibles.
      } finally {
        if (!cancelled) {
          setLoading(false);
          setIsFetching(false);
        }
      }
    };

    void loadAppointments();

    return () => {
      cancelled = true;
    };
  }, [date, view, reloadVersion]);

  // Mientras se consulta una nueva fecha, mostramos la última
  // consulta exitosa para evitar cambios bruscos en pantalla.
  const displayDate = loadedQuery?.date ?? date;
  const displayView = loadedQuery?.view ?? view;

  const dayAppointments = useMemo(() => {
    const selectedDateKey = getDateKey(displayDate);

    return appointments.filter(
      (appointment) =>
        getDateKey(new Date(appointment.scheduledAt)) === selectedDateKey
    );
  }, [appointments, displayDate]);

  const openCreate = (time = "09:00") => {
    setCreateTime(time);
  };
const openCreateForDate = (selectedDate: Date) => {
  setDate(selectedDate);
  setCreateTime("09:00");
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
    setReloadVersion((current) => current + 1);
  };

  const hasLoadedData = loadedQuery !== null;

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

        {/* Indicador discreto de actualización */}
        {isFetching && hasLoadedData && (
          <div
            className="flex items-center gap-2 text-xs font-medium text-violet-600"
            role="status"
            aria-live="polite"
          >
            <RefreshCw size={13} className="animate-spin" />
            Actualizando agenda...
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={reloadAppointments}
              className="inline-flex items-center gap-2 self-start rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
            >
              <RefreshCw size={15} />
              Reintentar
            </button>
          </div>
        )}

        {/* Primera carga */}
        {loading && !hasLoadedData ? (
          <div className="flex min-h-64 items-center justify-center rounded-xl border border-neutral-200 bg-white">
            <div className="flex items-center gap-3 text-sm text-neutral-500">
              <RefreshCw size={18} className="animate-spin" />
              Cargando agenda...
            </div>
          </div>
        ) : (
          <>
            {/* Agenda diaria */}
{/* Vista diaria */}
{displayView === "day" && (
  <section className="space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <h2 className="text-lg font-bold text-neutral-900">
          Citas del día
        </h2>

        <p className="mt-1 text-sm text-neutral-500">
          {dateFormatter.format(displayDate)} ·{" "}
          {dayAppointments.length}{" "}
          {dayAppointments.length === 1
            ? "cita registrada"
            : "citas registradas"}
        </p>
      </div>
    </div>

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
  </section>
)}

{/* Vista semanal */}
{displayView === "week" && (
  <AgendaWeekView
    date={displayDate}
    appointments={appointments}
    onSelect={setSelectedAppointment}
    onCreate={openCreateForDate}
  />
)}

{/* Vista mensual */}
{displayView === "month" && (
  <MonthCalendar
    date={displayDate}
    appointments={appointments}
    onDateChange={setDate}
    onSelectDay={(selectedDate) => {
      setDate(selectedDate);
      setView("day");
    }}
  />
)}
          </>
        )}

        {/* Modal de citas agrupadas */}
        {selectedGroup && (
          <AppointmentGroupModal
            time={selectedGroup.time}
            appointments={selectedGroup.appointments}
            onClose={closeGroup}
            onSelect={handleSelectFromGroup}
          />
        )}

        {/* Modal de detalle */}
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
                  className="rounded-lg p-2 text-neutral-500 transition-colors hover:bg-neutral-100"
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

        {/* Modal de creación */}
        {createTime && (
          <AppointmentFlowModal
            date={date}
            initialTime={createTime}
            onClose={() => setCreateTime(null)}
            onCreated={() => {
              setCreateTime(null);
              reloadAppointments();
            }}
          />
        )}
<FloatingActionButton
  actions={[
    {
      label: "Nueva cita",
      icon: CalendarPlus,
      onClick: () => openCreate(),
    },
  ]}
/>
      </div>
    </main>
  );
}

