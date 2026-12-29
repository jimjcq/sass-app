

import { UserPlus, Users } from "lucide-react";

interface Props {
  onCreate: () => void;
}

export default function UsersHeader({ onCreate }: Props) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <div className="flex items-center gap-2">
          <Users size={23} className="text-neutral-700" />
          <h1 className="text-2xl font-bold text-neutral-900">
            Usuarios
          </h1>
        </div>
        <p className="mt-1 text-sm text-neutral-500">
          Administra los trabajadores de tu empresa.
        </p>
      </div>

      <button
        type="button"
        onClick={onCreate}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
      >
        <UserPlus size={17} />
        Nuevo usuario
      </button>
    </div>
  );
}
