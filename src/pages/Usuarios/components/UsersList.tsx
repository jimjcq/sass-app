

import { LoaderCircle, Users, ChevronDown } from "lucide-react";

import type { AppUser } from "../../../services/users.service";
import UserListItem from "./UserListItem";

interface Props {
  users: AppUser[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  search: string;
  error: string | null;
  onChangePassword: (user: AppUser) => void;
  onLoadMore: () => void;
}

export default function UsersList({
  users,
  loading,
  loadingMore,
  hasMore,
  search,
  error,
  onChangePassword,
  onLoadMore,
}: Props) {
  if (loading) {
    return (
      <div className="flex justify-center rounded-xl border border-neutral-200 bg-white p-12">
        <LoaderCircle
          className="animate-spin text-neutral-400"
          size={25}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white px-5 py-14 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">
          <Users size={25} />
        </div>

        <h3 className="mt-4 font-semibold text-neutral-900">
          {search
            ? "No encontramos resultados"
            : "Tu equipo está vacío"}
        </h3>

        <p className="mt-1 text-sm text-neutral-500">
          {search
            ? "Prueba con otro nombre, DNI o teléfono."
            : "Registra tu primer trabajador para comenzar."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3">
        {users.map((user) => (
          <UserListItem
            key={user.id}
            user={user}
            onChangePassword={onChangePassword}
          />
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            {loadingMore ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <ChevronDown size={16} />
            )}

            {loadingMore ? "Cargando..." : "Cargar más"}
          </button>
        </div>
      )}

      {!hasMore && users.length > 0 && (
        <p className="py-3 text-center text-xs text-neutral-400">
          No hay más usuarios.
        </p>
      )}
    </div>
  );
}

