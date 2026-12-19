

import { LoaderCircle } from "lucide-react";

interface Props {
  saving: boolean;
  disabled: boolean;
  onCancel: () => void;
}

export default function AppointmentFooter({
  saving,
  disabled,
  onCancel,
}: Props) {
  return (
    <footer className="flex gap-3 border-t border-neutral-100 p-5 sm:px-6">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={saving || disabled}
        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? (
          <>
            <LoaderCircle size={17} className="animate-spin" />
            Guardando...
          </>
        ) : (
          "Registrar cita"
        )}
      </button>
    </footer>
  );
}
