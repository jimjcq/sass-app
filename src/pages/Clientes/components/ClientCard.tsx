

import {
  CalendarDays,
  Pencil,
  Phone,
  Wallet,
  X,
} from "lucide-react";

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
      : "Cumpleaños no registrado";

  const initials = client.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <article className="group flex min-w-0 items-center gap-3 border-b border-neutral-100 bg-white px-4 py-3 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/50">

      {/* Avatar */}
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sm font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
        {initials || "C"}
      </div>

      {/* Información */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="truncate text-[14px] font-semibold text-neutral-900 dark:text-white">
            {client.name}
          </h3>

          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              client.status === "ACTIVE"
                ? "bg-green-500"
                : "bg-neutral-300"
            }`}
            title={client.status === "ACTIVE" ? "Activa" : "Inactiva"}
          />
        </div>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
          <Phone size={12} />
          <span className="truncate">
            {client.phone || "Sin teléfono"}
          </span>
        </div>

        <div className="mt-1 flex items-center gap-1.5 text-xs text-neutral-400">
          <CalendarDays size={12} />
          <span className="truncate">{birthday}</span>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onDetails(client)}
          title="Detalles y saldo"
          aria-label={`Detalles y saldo de ${client.name}`}
          className="rounded-full p-2.5 text-neutral-500 transition hover:bg-amber-50 hover:text-amber-700 dark:hover:bg-amber-950"
        >
          <Wallet size={18} />
        </button>

        <button
          type="button"
          onClick={() => onEdit(client)}
          title="Editar cliente"
          aria-label={`Editar ${client.name}`}
          className="rounded-full p-2.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <Pencil size={17} />
        </button>

        <button
          type="button"
          onClick={() => onDeactivate(client)}
          title="Desactivar cliente"
          aria-label={`Desactivar ${client.name}`}
          className="hidden rounded-full p-2.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600 sm:block"
        >
          <X size={17} />
        </button>
      </div>
    </article>
  );
}

