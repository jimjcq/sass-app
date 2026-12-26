

import type {
  DashboardAppointment,
  DashboardStats,
  DashboardPopularService,
} from "../../../services/dashboard.service";

export type { DashboardStats };

export interface PopularService extends DashboardPopularService {}

export interface DashboardData {
  appointments: DashboardAppointment[];
  upcomingAppointments: DashboardAppointment[];
  stats: DashboardStats;
  popularServices: PopularService[];
  availableAdvanceBalance: number;
  accountsWithAdvanceBalance: number;
  date: string;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

