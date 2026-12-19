import type { Client } from "../../../../services/clients.service";
import { useAppointmentForm } from "../../hooks/useAppointmentForm";

import AppointmentHeader from "./AppointmentHeader";
import AppointmentClientCard from "./AppointmentClientCard";
import AppointmentDateTime from "./AppointmentDateTime";
import AppointmentServices from "./AppointmentServices";
import AppointmentSummary from "./AppointmentSummary";
import AppointmentFooter from "./AppointmentFooter";

interface Props {
  date: Date;
  initialTime: string;
  selectedClient: Client | null;
  visible: boolean;
  onChangeClient: () => void;
  onClose: () => void;
  onCreated: () => void;
}

function formatPrice(value: number) {
  return value.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function AppointmentFormModal({
  date,
  initialTime,
  selectedClient,
  visible,
  onChangeClient,
  onClose,
  onCreated,
}: Props) {
  const form = useAppointmentForm({
    date,
    initialTime,
    client: selectedClient,
    onCreated,
  });

  return (
    <div
      className={
        visible
          ? "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
          : "hidden"
      }
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <AppointmentHeader onClose={onClose} />

        <form
          onSubmit={form.handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
            {form.error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {form.error}
              </div>
            )}

            {selectedClient && (
              <AppointmentClientCard
                client={selectedClient}
                onChange={onChangeClient}
              />
            )}

            <AppointmentDateTime
              date={form.appointmentDate}
              time={form.appointmentTime}
              onDateChange={form.setAppointmentDate}
              onTimeChange={form.setAppointmentTime}
            />

            <AppointmentServices
              services={form.services}
              selectedIds={form.selectedServiceIds}
              loading={form.loadingData}
              onToggle={form.toggleService}
            />

            {form.selectedServices.length > 0 && (
              <AppointmentSummary
                count={form.selectedServices.length}
                totalMin={form.totalPrice.min}
                totalMax={form.totalPrice.max}
              />
            )}
          </div>

          <AppointmentFooter
            saving={form.saving}
            disabled={
              form.loadingData ||
              !selectedClient ||
              form.selectedServiceIds.length === 0
            }
            onCancel={onClose}
          />
        </form>
      </div>
    </div>
  );
}
