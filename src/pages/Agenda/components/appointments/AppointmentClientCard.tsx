import { UserRound, RefreshCw } from "lucide-react";
import type { Client } from "../../../../services/clients.service";

interface Props {
  client: Client;
  onChange: () => void;
}

export default function AppointmentClientCard({
  client,
  onChange,
}: Props) {
  return (
    <section>
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">
        Clienta
      </h3>

      <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-neutral-600">
            <UserRound size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-900">
              {client.name}
            </p>

            <div className="mt-1 space-y-0.5">
              {client.phone && (
                <p className="truncate text-xs text-neutral-500">
                  Teléfono: {client.phone}
                </p>
              )}

              {client.waId && (
                <p className="truncate text-xs text-neutral-500">
                  WAID: {client.waId}
                </p>
              )}

              {!client.phone && !client.waId && (
                <p className="text-xs text-neutral-500">
                  Sin identificador registrado
                </p>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onChange}
          className="ml-3 flex shrink-0 items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
        >
          <RefreshCw size={14} />
          Cambiar
        </button>
      </div>
    </section>
  );
}
