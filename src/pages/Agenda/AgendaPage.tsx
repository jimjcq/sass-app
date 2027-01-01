

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, CalendarPlus } from "lucide-react";

import AgendaHeader from "./components/AgendaHeader";
import AgendaToolbar, {
  type AgendaView,
} from "./components/AgendaToolbar";
import DayTimeline from "./components/DayTimeline";
import MonthCalendar from "./components/MonthCalendar";
import AppointmentGroupModal from "./components/AppointmentGroupModal";
import AppointmentFlowModal from "./components/appointments/AppointmentFlowModal";
import AppointmentDetailsModal from "./components/AppointmentDetailsModal";
import AgendaWeekView from "./components/AgendaWeekView";

import type {
  AgendaAppointment,
  AppointmentStatus,
} from "./types/agenda.types";

import {
  getAppointments,
  updateAppointment,
  cancelAppointment,
} from "../../services/appointments.service";

import FloatingActionButton from "../../components/FloatingActionButton";

const TIME_ZONE = "America/Lima";

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "long",
  year: "numeric",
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

  const year = Number(
    parts.find((part) => part.type === "year")?.value
  );

  const month = Number(
    parts.find((part) => part.type === "month")?.value
  );

  const day = Number(
    parts.find((part) => part.type === "day")?.value
  );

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

  const [appointments, setAppointments] = useState<
    AgendaAppointment[]
  >([]);

  // loading: primera carga.
  // isFetching: cualquier consulta posterior.
  const [loading, setLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Última consulta que terminó correctamente.
  const [loadedQuery, setLoadedQuery] =
    useState<LoadedQuery | null>(null);

  // Permite actualizar la agenda.
  const [reloadVersion, setReloadVersion] = useState(0);

  const [selectedAppointment, setSelectedAppointment] =
    useState<AgendaAppointment | null>(null);

  const [selectedGroup, setSelectedGroup] = useState<{
    time: string;
    appointments: AgendaAppointment[];
  } | null>(null);

  const [createTime, setCreateTime] = useState<string | null>(
    null
  );

  // Cargar citas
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
            clientId: appointment.client.id,
            clientName: appointment.client.name,
            clientDni: appointment.client.dni,
            clientPhone: appointment.client.phone,
            clientUsername: appointment.client.username,
            clientWaId: appointment.client.waId,

            services: appointment.services.map(
              (item) => item.service.name
            ),

            serviceItems: appointment.services.map(
              (item) => item.service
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

  // Mantener visible la última consulta exitosa
  // durante una actualización.
  const displayDate = loadedQuery?.date ?? date;
  const displayView = loadedQuery?.view ?? view;

  const dayAppointments = useMemo(() => {
    const selectedDateKey = getDateKey(displayDate);

    return appointments.filter(
      (appointment) =>
        getDateKey(new Date(appointment.scheduledAt)) ===
        selectedDateKey
    );
  }, [appointments, displayDate]);

  // Abrir creación
  const openCreate = (time = "09:00") => {
    setCreateTime(time);
  };

  const openCreateForDate = (selectedDate: Date) => {
    setDate(selectedDate);
    setCreateTime("09:00");
  };

  // Cerrar detalle
  const closeAppointmentDetails = () => {
    setSelectedAppointment(null);
  };

  // Cerrar grupo
  const closeGroup = () => {
    setSelectedGroup(null);
  };

  // Seleccionar cita desde grupo
  const handleSelectFromGroup = (
    appointment: AgendaAppointment
  ) => {
    setSelectedGroup(null);
    setSelectedAppointment(appointment);
  };

  // Actualizar agenda
  const reloadAppointments = () => {
    setReloadVersion((current) => current + 1);
  };

  // Actualizar estado de una cita
  const handleAppointmentStatusChange = async (
    status: AppointmentStatus
  ) => {
    if (!selectedAppointment) return;

    const appointmentId = selectedAppointment.id;

    // Cancelación mediante DELETE
    if (status === "CANCELLED") {
      await cancelAppointment(appointmentId);
    } else {
      // Confirmar, completar o marcar como no desea servicio
      await updateAppointment(appointmentId, { status });
    }

    // Actualizar inmediatamente la agenda
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId
          ? { ...appointment, status }
          : appointment
      )
    );

    // Actualizar también la cita abierta en el modal
    setSelectedAppointment((current) =>
      current && current.id === appointmentId
        ? { ...current, status }
        : current
    );
  };

  // Modificar únicamente el horario de una cita.
  // No modifica servicios, adelantos ni información financiera.
  const handleAppointmentScheduleChange = async (
    scheduledAt: string
  ) => {
    if (!selectedAppointment) return;

    const appointmentId = selectedAppointment.id;

    const updated = await updateAppointment(appointmentId, {
      scheduledAt,
    });

    // Actualizar inmediatamente la agenda.
    setAppointments((current) =>
      current.map((appointment) =>
        appointment.id === appointmentId
          ? {
              ...appointment,
              scheduledAt: updated.scheduledAt,
            }
          : appointment
      )
    );

    // Actualizar también el modal abierto.
    setSelectedAppointment((current) =>
      current && current.id === appointmentId
        ? {
            ...current,
            scheduledAt: updated.scheduledAt,
          }
        : current
    );
  };

  const hasLoadedData = loadedQuery !== null;

  return (
    <main className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">

        <AgendaHeader />

        <AgendaToolbar
          view={view}
          date={date}
          onViewChange={setView}
          onDateChange={setDate}
        />

        {/* Indicador de actualización */}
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
              type="button"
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

        {/* Modal de detalle de cita */}
        {selectedAppointment && (
          <AppointmentDetailsModal
            appointment={selectedAppointment}
            onClose={closeAppointmentDetails}
            onStatusChange={handleAppointmentStatusChange}
            onScheduleChange={handleAppointmentScheduleChange}
          />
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

        {/* Botón flotante */}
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

