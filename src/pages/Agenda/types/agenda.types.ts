
export type AppointmentStatus =
  | "SCHEDULED"
  | "COMPLETED"
  | "CANCELLED"
  | "DECLINED";

export interface AgendaAppointment {
  id: number;
  clientName: string;
  services: string[];
  scheduledAt: string;
  status: AppointmentStatus;
}

