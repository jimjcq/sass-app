

import type {
  DashboardAppointment,
  DashboardStats,
  DashboardPopularService,
  DashboardEconomics,
} from "../../../services/dashboard.service";

export type { DashboardStats };

export type PopularService = DashboardPopularService;

export interface DashboardData {
  appointments: DashboardAppointment[];
  upcomingAppointments: DashboardAppointment[];
  stats: DashboardStats;
  popularServices: PopularService[];

  economics: DashboardEconomics;

  availableAdvanceBalance: number;
  accountsWithAdvanceBalance: number;

  date: string;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

