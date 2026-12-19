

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

  function handleSelectClient(selectedClient: Client) {
    console.log("CLIENTA SELECCIONADA:", selectedClient);

    setClient(selectedClient);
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

  console.log({
    selectorOpen,
    selectedClient: client,
    formVisible: !selectorOpen && client !== null,
  });

  return (
    <>
      <AppointmentFormModal
        date={date}
        initialTime={initialTime}
        selectedClient={client}
        visible={!selectorOpen && client !== null}
        onChangeClient={handleChangeClient}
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

