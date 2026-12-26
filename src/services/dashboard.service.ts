

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export type DashboardAppointmentStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED"
  | "DECLINED";

export interface DashboardAppointment {
  id: number;
  scheduledAt: string;
  status: DashboardAppointmentStatus;
  client: {
    id: string;
    name: string;
    phone: string | null;
  };
  services: {
    service: {
      id: number;
      name: string;
    };
  }[];
}

export interface DashboardStats {
  total: number;
  completed: number;
  scheduled: number;
  cancelled: number;
  declined: number;
}

export interface DashboardPopularService {
  name: string;
  count: number;
}

export interface DashboardDailyResponse {
  date: string;
  appointments: {
    stats: DashboardStats;
    upcoming: DashboardAppointment[];
  };
  popularServices: DashboardPopularService[];
  advances: {
    accountsWithBalance: number;
    availableBalance: number;
  };
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Ocurrió un error.");
  }

  return result.data as T;
}

export const getDailyDashboard = (): Promise<DashboardDailyResponse> => {
  return request<DashboardDailyResponse>("/dashboard/daily");
};
