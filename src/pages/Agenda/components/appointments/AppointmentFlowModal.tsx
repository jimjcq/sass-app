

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

  const handleSelectClient = (selectedClient: Client) => {
    setClient(selectedClient);
    setSelectorOpen(false);
  };

  const handleCloseSelector = () => {
    if (client) {
      setSelectorOpen(false);
      return;
    }

    onClose();
  };

  return (
    <>
      <AppointmentFormModal
        date={date}
        initialTime={initialTime}
        selectedClient={client}
        visible={!selectorOpen && client !== null}
        onChangeClient={() => setSelectorOpen(true)}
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

