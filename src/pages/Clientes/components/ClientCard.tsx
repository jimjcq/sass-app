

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

// Colores asignados según la primera letra
const avatarColors: Record<string, string> = {
  A: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  B: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  C: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  D: "bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300",
  E: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  F: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  G: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  H: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  I: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  J: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  K: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  L: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  M: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  N: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300",
  O: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
  P: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  Q: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  R: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  S: "bg-lime-100 text-lime-700 dark:bg-lime-950 dark:text-lime-300",
  T: "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  U: "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300",
  V: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  W: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  X: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  Y: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  Z: "bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300",
};

const defaultAvatarColor =
  "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300";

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

  const firstLetter = client.name
    .trim()
    .charAt(0)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  const avatarColor = avatarColors[firstLetter] ?? defaultAvatarColor;

  return (
    <article className="group flex min-w-0 items-center gap-3 border-b border-neutral-100 bg-white px-4 py-3 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800/50">

      {/* Avatar */}
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor}`}
      >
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

