export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "DECLINED";export interface AgendaAppointment {
  id: number;
  clientName: string;
  services: string[];
  scheduledAt: string;
  status: AppointmentStatus;
}

