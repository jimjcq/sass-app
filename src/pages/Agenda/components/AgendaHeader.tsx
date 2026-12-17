

import { CalendarDays, Plus } from "lucide-react";

interface Props {
  onCreate: () => void;
}

export default function AgendaHeader({ onCreate }: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <CalendarDays size={25} className="text-neutral-900" />
          <h1 className="text-2xl font-bold text-neutral-900">
            Agenda
          </h1>
        </div>

        <p className="mt-1 text-sm text-neutral-500">
          Organiza y administra las citas de tus clientas.
        </p>
      </div>

      <button
        onClick={onCreate}
        className="flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
      >
        <Plus size={18} />
        Nueva cita
      </button>
    </div>
  );
}
