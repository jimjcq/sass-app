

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

export default function Dashboard() {
  const dashboard = useDashboard();

  const clients = useClients({
    loadInitially: false,
    onSaved: dashboard.refresh,
  });

  const [showAppointment, setShowAppointment] = useState(false);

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
      </div>
    </main>
  );
}

