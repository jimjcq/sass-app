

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
  advanceAmount: string;
  onAdvanceAmountChange: (value: string) => void;
  paymentMethodId: string;
  onPaymentMethodChange: (value: string) => void;
  onClose: () => void;
  onCreated: () => void;
}

export default function AppointmentFormModal({
  date,
  initialTime,
  selectedClient,
  visible,
  onChangeClient,
  advanceAmount,
  onAdvanceAmountChange,
  paymentMethodId,
  onPaymentMethodChange,
  onClose,
  onCreated,
}: Props) {
  const form = useAppointmentForm({
    date,
    initialTime,
    client: selectedClient,
    onCreated,
    advanceAmount,
    paymentMethodId,
  });

  if (!visible) return null;

  return (
    <div
      className="
        fixed inset-0 z-50
        flex items-end justify-center
        overflow-hidden bg-black/50
        sm:items-center sm:p-4
      "
      onClick={onClose}
    >
      <div
        className="
          flex h-[94dvh] w-full min-w-0 max-w-2xl
          flex-col overflow-hidden
          rounded-t-3xl bg-white shadow-2xl
          sm:h-auto sm:max-h-[90dvh]
          sm:rounded-2xl
        "
        onClick={(event) => event.stopPropagation()}
      >
        <div className="shrink-0">
          <AppointmentHeader onClose={onClose} />
        </div>

        <form
          onSubmit={form.handleSubmit}
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
        >
          <div
            className="
              min-h-0 min-w-0 flex-1
              overflow-y-auto overflow-x-hidden
              overscroll-contain
              px-4 py-5
              sm:px-6 sm:py-6
            "
            style={{
              WebkitOverflowScrolling: "touch",
              scrollbarGutter: "stable",
            }}
          >
            <div className="mx-auto w-full min-w-0 max-w-full space-y-5 sm:space-y-6">
              {form.error && (
                <div className="max-w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 break-words">
                  {form.error}
                </div>
              )}

              {selectedClient && (
                <AppointmentClientCard
                  client={selectedClient}
                  onChange={onChangeClient}
                  advanceAmount={advanceAmount}
                  onAdvanceAmountChange={onAdvanceAmountChange}
                  paymentMethodId={paymentMethodId}
                  onPaymentMethodChange={onPaymentMethodChange}
                  paymentMethods={form.paymentMethods}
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
          </div>

          <div
            className="
              z-10 shrink-0 border-t border-gray-100
              bg-white
              pb-[max(env(safe-area-inset-bottom),12px)]
            "
          >
            <AppointmentFooter
              saving={form.saving}
              disabled={
                form.loadingData ||
                form.saving ||
                form.appointmentCreated ||
                !selectedClient ||
                form.selectedServiceIds.length === 0
              }
              onCancel={onClose}
            />
          </div>
        </form>
      </div>
    </div>
  );
}

