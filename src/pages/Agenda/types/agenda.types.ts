

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "DECLINED";

export interface AgendaAppointmentService {
  id: number;
  name: string;
  price: number | string;
  priceMax: number | string | null;
  durationMinutes: number;
  color: string | null;
}

export interface AgendaAppointment {
  id: number;
  clientId: string;
  clientName: string;
  clientDni: string | null;
  clientPhone: string | null;
  clientUsername: string | null;
  clientWaId: string | null;
  services: string[];
  serviceItems: AgendaAppointmentService[];
  scheduledAt: string;
  status: AppointmentStatus;
}
