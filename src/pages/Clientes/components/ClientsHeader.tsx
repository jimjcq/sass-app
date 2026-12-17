import { Plus, Users } from "lucide-react";

interface Props {
  onNew: () => void;
}

export default function ClientsHeader({ onNew }: Props) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-neutral-700" />
          <h1 className="text-2xl font-semibold text-neutral-900">Clientes</h1>
        </div>
        <p className="mt-1 text-sm text-neutral-500">
          Administra la información de tus clientas.
        </p>
      </div>

      <button
        type="button"
        onClick={onNew}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white hover:bg-neutral-700"
      >
        <Plus size={17} />
        Nuevo cliente
      </button>
    </header>
  );
}
