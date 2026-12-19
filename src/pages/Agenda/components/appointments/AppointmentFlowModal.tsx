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

  return (
    <>
      <AppointmentFormModal
        date={date}
        initialTime={initialTime}
        selectedClient={client}
        visible={!selectorOpen && !!client}
        onChangeClient={() => setSelectorOpen(true)}
        onClose={onClose}
        onCreated={onCreated}
      />

      <AppointmentClientSelectorModal
        open={selectorOpen}
        onClose={() => {
          if (client) {
            setSelectorOpen(false);
          } else {
            onClose();
          }
        }}
        onSelect={(selectedClient) => {
          setClient(selectedClient);
          setSelectorOpen(false);
        }}
      />
    </>
  );
}
