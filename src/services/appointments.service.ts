

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "DECLINED";
export interface AppointmentClient {
  id: string;
  name: string;
  phone: string | null;
  dni: string | null;
  username: string | null;
  waId: string | null;
}

export interface AppointmentServiceItem {
  id: number;
  name: string;
  price: number | string;
  priceMax: number | string | null;
  durationMinutes: number;
  color: string | null;
}

export interface AppointmentService {
  tenantId: string;
  appointmentId: number;
  serviceId: number;
  service: AppointmentServiceItem;
}

export interface Appointment {
  id: number;
  tenantId: string;
  clientId: string;
  scheduledAt: string;
  status: AppointmentStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  client: AppointmentClient;
  services: AppointmentService[];
}

export interface AppointmentFormData {
  clientId: string;
  scheduledAt: string;
  serviceIds: number[];
  notes?: string | null;
}

export interface AppointmentUpdateData {
  clientId?: string;
  scheduledAt?: string;
  serviceIds?: number[];
  notes?: string | null;
  status?: AppointmentStatus;
}

export interface AppointmentsList {
  appointments: Appointment[];
  nextCursor: number | null;
  hasMore: boolean;
}

export interface GetAppointmentsParams {
  from: string;
  to: string;
  status?: AppointmentStatus;
  clientId?: string;
  limit?: number;
  cursor?: number;
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Ocurrió un error.");
  }

  return result.data as T;
}

// LISTAR CITAS
export const getAppointments = (
  params: GetAppointmentsParams
): Promise<AppointmentsList> => {
  const query = new URLSearchParams();

  query.set("from", params.from);
  query.set("to", params.to);

  if (params.status) {
    query.set("status", params.status);
  }

  if (params.clientId) {
    query.set("clientId", params.clientId);
  }

  if (params.limit) {
    query.set("limit", String(params.limit));
  }

  if (params.cursor) {
    query.set("cursor", String(params.cursor));
  }

  return request<AppointmentsList>(
    `/appointments?${query.toString()}`
  );
};

// OBTENER UNA CITA
export const getAppointment = (
  id: number
): Promise<Appointment> => {
  return request<Appointment>(`/appointments/${id}`);
};

// CREAR CITA
export const createAppointment = (
  data: AppointmentFormData
): Promise<Appointment> => {
  return request<Appointment>("/appointments", {
    method: "POST",
    body: JSON.stringify(data),
  });
};

// ACTUALIZAR CITA
export const updateAppointment = (
  id: number,
  data: AppointmentUpdateData
): Promise<Appointment> => {
  return request<Appointment>(`/appointments/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
};

// CANCELAR CITA
export const cancelAppointment = (
  id: number
): Promise<void> => {
  return request<void>(`/appointments/${id}`, {
    method: "DELETE",
  });
};

