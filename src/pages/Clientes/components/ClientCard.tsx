import { CalendarDays, Pencil, Phone, Wallet, X } from "lucide-react";
import type { Client } from "../../../services/clients.service";

interface Props {
  client: Client;
  onEdit: (client: Client) => void;
  onDeactivate: (client: Client) => void;
  onDetails: (client: Client) => void;
}

const months = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

export default function ClientCard({
  client,
  onEdit,
  onDeactivate,
  onDetails,
}: Props) {
  const birthday =
    client.birthdayDay && client.birthdayMonth
      ? `${client.birthdayDay} de ${months[client.birthdayMonth - 1]}`
      : "No registrado";

  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-neutral-900">{client.name}</h3>
          <span className={`mt-1 inline-flex rounded-full px-2 py-1 text-xs ${
            client.status === "ACTIVE"
              ? "bg-green-50 text-green-700"
              : "bg-neutral-100 text-neutral-500"
          }`}>
            {client.status === "ACTIVE" ? "Activo" : "Inactivo"}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(client)}
            title="Editar cliente"
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
          >
            <Pencil size={17} />
          </button>
          <button
            type="button"
            onClick={() => onDeactivate(client)}
            title="Desactivar cliente"
            className="rounded-lg p-2 text-neutral-500 hover:bg-red-50 hover:text-red-600"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm text-neutral-500">
        <div className="flex items-center gap-2">
          <Phone size={16} />
          <span>{client.phone || "Sin teléfono"}</span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays size={16} />
          <span>{birthday}</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDetails(client)}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
      >
        <Wallet size={17} />
        Detalles y saldo
      </button>
    </article>
  );
}
