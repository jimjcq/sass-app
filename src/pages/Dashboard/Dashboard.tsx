import { useState } from "react";

import DashboardHeader from "./components/DashboardHeader";
import QuickActions from "./components/QuickActions";
import DailyStats from "./components/DailyStats";
import UpcomingAppointments from "./components/UpcomingAppointments";
import PopularServices from "./components/PopularServices";
import EconomicSummary from "./components/EconomicSummary";
import DashboardAlerts from "./components/DashboardAlerts";

import { useDashboard } from "./hooks/useDashboard";
import { useClients } from "../Clientes/hooks/useClients";

import ClientFormModal from "../Clientes/components/ClientFormModal";
import AppointmentFlowModal from "../Agenda/components/appointments/AppointmentFlowModal";
import AppointmentDetailsModal from "../Agenda/components/AppointmentDetailsModal";

import {
  getAppointment,
  updateAppointment,
  type Appointment,
  type AppointmentStatus,
} from "../../services/appointments.service";

import type { DashboardAppointment } from "../../services/dashboard.service";
import type { AgendaAppointment } from "../Agenda/types/agenda.types";

// Convierte la cita del backend al formato que utiliza el modal de Agenda.
function mapAppointmentToAgenda(
  appointment: Appointment
): AgendaAppointment {
  return {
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
  };
}

export default function Dashboard() {
  const dashboard = useDashboard();

  const clients = useClients({
    loadInitially: false,
    onSaved: dashboard.refresh,
  });

  const [showAppointment, setShowAppointment] = useState(false);

  const [selectedAppointment, setSelectedAppointment] =
    useState<AgendaAppointment | null>(null);

  const [loadingAppointment, setLoadingAppointment] =
    useState(false);

  const [appointmentError, setAppointmentError] =
    useState<string | null>(null);

  // Abrir los detalles de una cita desde el Dashboard.
  const handleSelectAppointment = async (
    appointment: DashboardAppointment
  ) => {
    try {
      setLoadingAppointment(true);
      setAppointmentError(null);

      const result = await getAppointment(appointment.id);

      setSelectedAppointment(mapAppointmentToAgenda(result));
    } catch (error) {
      setAppointmentError(
        error instanceof Error
          ? error.message
          : "No se pudieron cargar los detalles de la cita."
      );
    } finally {
      setLoadingAppointment(false);
    }
  };

  // Actualizar el estado desde el mismo modal de Agenda.
  const handleAppointmentStatusChange = async (
    status: AppointmentStatus
  ) => {
    if (!selectedAppointment) return;

    const updatedAppointment = await updateAppointment(
      selectedAppointment.id,
      { status }
    );

    setSelectedAppointment(
      mapAppointmentToAgenda(updatedAppointment)
    );

    dashboard.refresh();
  };

  // Modificar la fecha y hora de la cita.
  const handleAppointmentScheduleChange = async (
    scheduledAt: string
  ) => {
    if (!selectedAppointment) return;

    const updatedAppointment = await updateAppointment(
      selectedAppointment.id,
      { scheduledAt }
    );

    setSelectedAppointment(
      mapAppointmentToAgenda(updatedAppointment)
    );

    dashboard.refresh();
  };

  const handleCloseAppointmentDetails = () => {
    setSelectedAppointment(null);
    setAppointmentError(null);
  };

  return (
    <main className="min-h-screen bg-neutral-50 px-4 pb-28 pt-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <DashboardHeader />

        <QuickActions
          onNewClient={clients.openNew}
          onNewAppointment={() => setShowAppointment(true)}
        />

        <DailyStats
          stats={dashboard.stats}
          loading={dashboard.loading}
          onRefresh={dashboard.refresh}
        />

        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3">
            <UpcomingAppointments
              appointments={dashboard.upcomingAppointments}
              loading={dashboard.loading}
              onSelectAppointment={handleSelectAppointment}
            />
          </div>

          <div className="lg:col-span-2">
            <PopularServices
              services={dashboard.popularServices}
              loading={dashboard.loading}
            />
          </div>
        </div>

        <EconomicSummary
          economics={dashboard.economics}
          loading={dashboard.loading}
        />

        <DashboardAlerts />

        {/* Modal de nuevo cliente */}
        <ClientFormModal
          open={clients.showForm}
          editing={clients.editing}
          form={clients.form}
          setForm={clients.setForm}
          saving={clients.saving}
          error={clients.error}
          onClose={clients.closeForm}
          onSubmit={clients.handleSave}
        />

        {/* Flujo de creación de cita */}
        {showAppointment && (
          <AppointmentFlowModal
            date={new Date()}
            initialTime="09:00"
            onClose={() => setShowAppointment(false)}
            onCreated={() => {
              setShowAppointment(false);
              dashboard.refresh();
            }}
          />
        )}

        {/* Modal de detalles de cita */}
        {selectedAppointment && (
          <AppointmentDetailsModal
            appointment={selectedAppointment}
            onClose={handleCloseAppointmentDetails}
            onStatusChange={handleAppointmentStatusChange}
            onScheduleChange={handleAppointmentScheduleChange}
          />
        )}

        {/* Cargando detalles */}
        {loadingAppointment && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 backdrop-blur-sm">
            <div className="rounded-xl bg-white px-5 py-4 text-sm font-medium text-neutral-700 shadow-lg">
              Cargando detalles de la cita...
            </div>
          </div>
        )}

        {/* Error al cargar detalles */}
        {appointmentError && (
          <div className="fixed bottom-6 left-1/2 z-[110] w-[calc(100%-32px)] max-w-md -translate-x-1/2 rounded-xl border border-red-200 bg-white p-4 shadow-lg">
            <p className="text-sm text-red-600">
              {appointmentError}
            </p>

            <button
              type="button"
              onClick={() => setAppointmentError(null)}
              className="mt-2 text-xs font-semibold text-neutral-600"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
