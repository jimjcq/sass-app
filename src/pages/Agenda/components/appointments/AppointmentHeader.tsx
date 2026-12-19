

import { X } from "lucide-react";

interface Props {
  title?: string;
  subtitle?: string;
  onClose: () => void;
}

export default function AppointmentHeader({
  title = "Nueva cita",
  subtitle = "Registra una nueva reserva",
  onClose,
}: Props) {
  return (
    <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
      <div>
        <h2 className="text-lg font-bold text-neutral-900">{title}</h2>
        <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
        aria-label="Cerrar"
      >
        <X size={20} />
      </button>
    </header>
  );
}
