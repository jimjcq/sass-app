

import { useState } from "react";
import type { Client } from "../../../../services/clients.service";

import AppointmentFormModal from "./AppointmentFormModal";
import AppointmentClientSelectorModal from "./AppointmentClientSelectorModal";

interface Props {
  date: Date;
  initialTime: string;
  onClose: () => void;
  onCreated: () => void;
}

export default function AppointmentFlowModal({
  date,
  initialTime,
  onClose,
  onCreated,
}: Props) {
  const [client, setClient] = useState<Client | null>(null);
  const [selectorOpen, setSelectorOpen] = useState(true);
  const [advanceAmount, setAdvanceAmount] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");

  function handleSelectClient(selectedClient: Client) {
    setClient(selectedClient);
    setAdvanceAmount("");
    setPaymentMethodId("");
    setSelectorOpen(false);
  }

  function handleChangeClient() {
    setSelectorOpen(true);
  }

  function handleCloseSelector() {
    if (client) {
      setSelectorOpen(false);
    } else {
      onClose();
    }
  }

  return (
    <>
      <AppointmentFormModal
        date={date}
        initialTime={initialTime}
        selectedClient={client}
        visible={!selectorOpen && client !== null}
        onChangeClient={handleChangeClient}
        advanceAmount={advanceAmount}
        onAdvanceAmountChange={setAdvanceAmount}
        paymentMethodId={paymentMethodId}
        onPaymentMethodChange={setPaymentMethodId}
        onClose={onClose}
        onCreated={onCreated}
      />

      <AppointmentClientSelectorModal
        open={selectorOpen}
        onClose={handleCloseSelector}
        onSelect={handleSelectClient}
      />
    </>
  );
}

