

import type { Appointment } from "../../../services/appointments.service";

export interface DashboardStats {
  total: number;
  completed: number;
  scheduled: number;
  cancelled: number;
  declined: number;
}

export interface PopularService {
  name: string;
  count: number;
}

export interface DashboardData {
  appointments: Appointment[];
  upcomingAppointments: Appointment[];
  stats: DashboardStats;
  popularServices: PopularService[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}
