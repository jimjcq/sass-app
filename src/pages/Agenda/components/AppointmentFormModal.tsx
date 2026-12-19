


import type { Client } from "../../../services/clients.service";
import { useAppointmentForm } from "../hooks/useAppointmentForm";

import AppointmentHeader from "./appointments/AppointmentHeader";
import AppointmentClientCard from "./appointments/AppointmentClientCard";
import AppointmentDateTime from "./appointments/AppointmentDateTime";
import AppointmentServices from "./appointments/AppointmentServices";
import AppointmentSummary from "./appointments/AppointmentSummary";
import AppointmentFooter from "./appointments/AppointmentFooter";


interface Props {
  date: Date;
  initialTime: string;
  selectedClient: Client | null;
  visible: boolean;
  onChangeClient: () => void;
  onClose: () => void;
  onCreated: () => void;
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
  const {
    services,
    selectedServiceIds,
    selectedServices,
    totalPrice,
    appointmentDate,
    appointmentTime,
    loadingData,
    saving,
    error,
    setAppointmentDate,
    setAppointmentTime,
    toggleService,
    handleSubmit,
  } = useAppointmentForm({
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
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {selectedClient && (
              <AppointmentClientCard
                client={selectedClient}
                onChange={onChangeClient}
              />
            )}

            <AppointmentDateTime
              date={appointmentDate}
              time={appointmentTime}
              onDateChange={setAppointmentDate}
              onTimeChange={setAppointmentTime}
            />

            <AppointmentServices
              services={services}
              selectedIds={selectedServiceIds}
              loading={loadingData}
              onToggle={toggleService}
            />

            {selectedServices.length > 0 && (
              <AppointmentSummary
                count={selectedServices.length}
                totalMin={totalPrice.min}
                totalMax={totalPrice.max}
              />
            )}
          </div>

          <AppointmentFooter
            saving={saving}
            disabled={
              saving ||
              loadingData ||
              !selectedClient ||
              selectedServiceIds.length === 0
            }
            onCancel={onClose}
          />
        </form>
      </div>
    </div>
  );
}

