

import DashboardHeader from "./components/DashboardHeader";
import QuickActions from "./components/QuickActions";
import DailyStats from "./components/DailyStats";
import UpcomingAppointments from "./components/UpcomingAppointments";
import PopularServices from "./components/PopularServices";
import EconomicSummary from "./components/EconomicSummary";
import DashboardAlerts from "./components/DashboardAlerts";

import { useDashboard } from "./hooks/useDashboard";

export default function Dashboard() {
  const dashboard = useDashboard();

  return (
    <main className="min-h-screen bg-neutral-50 px-4 pb-28 pt-5 md:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <DashboardHeader />

        <QuickActions />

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
      </div>
    </main>
  );
}
