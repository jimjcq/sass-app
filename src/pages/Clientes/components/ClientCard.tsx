
import { AtSign } from "lucide-react";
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

  const firstLetter = client.name
    .trim()
    .charAt(0)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();

  const initials = client.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  const avatarColor = avatarColors[firstLetter] ?? defaultAvatarColor;
  const isActive = client.status === "ACTIVE";

  return (
    <article className="group flex min-h-[76px] min-w-0 items-center gap-3 bg-white px-3 py-3 transition-colors duration-150 hover:bg-neutral-50 active:bg-neutral-100/70 dark:bg-neutral-900 dark:hover:bg-neutral-800/60 dark:active:bg-neutral-800 sm:px-4">

      {/* Avatar */}
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor}`}
      >
        {initials || "C"}
      </div>

      {/* Información */}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <h3 className="truncate text-sm font-semibold text-neutral-900 dark:text-white">
            {client.name}
          </h3>

          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              isActive ? "bg-emerald-500" : "bg-neutral-300 dark:bg-neutral-600"
            }`}
            title={isActive ? "Activa" : "Inactiva"}
          />
        </div>

        <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
          <Phone size={12} className="shrink-0" />
          <span className="truncate">
            {client.phone || "Sin teléfono"}
          </span>
        </div>
{client.username && (
  <div className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
    <AtSign className="h-3.5 w-3.5 shrink-0" />
    <span className="truncate font-medium text-neutral-700">
      {client.username.replace(/^@/, "")}
    </span>
  </div>
)}

{client.bsuid && (
  <div className="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
    <span className="shrink-0 font-medium">BSUID:</span>
    <span
      className="truncate font-mono text-neutral-700 dark:text-neutral-300"
      title={client.bsuid}
    >
      {client.bsuid}
    </span>
  </div>
)}

        <div className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-neutral-400 dark:text-neutral-500">
          <CalendarDays size={12} className="shrink-0" />
          <span className="truncate">{birthday}</span>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={() => onDetails(client)}
          title="Detalles y saldo"
          aria-label={`Detalles y saldo de ${client.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-amber-50 hover:text-amber-700 active:scale-95 dark:text-neutral-400 dark:hover:bg-amber-950/50 dark:hover:text-amber-300"
        >
          <Wallet size={18} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => onEdit(client)}
          title="Editar cliente"
          aria-label={`Editar ${client.name}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
        >
          <Pencil size={17} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          onClick={() => onDeactivate(client)}
          title="Desactivar cliente"
          aria-label={`Desactivar ${client.name}`}
          className="hidden h-9 w-9 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 active:scale-95 dark:hover:bg-red-950/40 sm:flex"
        >
          <X size={17} />
        </button>
      </div>
    </article>
  );
}

