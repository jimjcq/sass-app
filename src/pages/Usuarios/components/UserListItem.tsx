

import {
  UserRound,
  Mail,
  Phone,
  CreditCard,
  KeyRound,
} from "lucide-react";

import type { AppUser } from "../../../services/users.service";

interface Props {
  user: AppUser;
  onChangePassword: (user: AppUser) => void;
}

export default function UserListItem({
  user,
  onChangePassword,
}: Props) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
          <UserRound size={21} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-neutral-900">
            {user.name}
          </h3>

          <div className="mt-2 flex flex-col gap-1.5 text-xs text-neutral-500 sm:flex-row sm:flex-wrap sm:gap-x-4">
            <span className="flex items-center gap-1.5">
              <Mail size={13} />
              {user.email}
            </span>

            {user.dni && (
              <span className="flex items-center gap-1.5">
                <CreditCard size={13} />
                {user.dni}
              </span>
            )}

            {user.phone && (
              <span className="flex items-center gap-1.5">
                <Phone size={13} />
                {user.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${
            user.status === "ACTIVE"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-neutral-100 text-neutral-500"
          }`}
        >
          {user.status === "ACTIVE" ? "Activo" : "Inactivo"}
        </span>

        <button
          type="button"
          onClick={() => onChangePassword(user)}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
        >
          <KeyRound size={15} />
          Cambiar contraseña
        </button>
      </div>
    </article>
  );
}
