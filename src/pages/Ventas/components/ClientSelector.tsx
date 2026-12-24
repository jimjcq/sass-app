

import { useState } from "react";
import {
  Search,
  UserRound,
  LoaderCircle,
  X,
  UserPlus,
  Pencil,
  AtSign,
} from "lucide-react";

import type { Client } from "../../../services/clients.service";
import CreateClientModal from "./CreateClientModal";

interface ClientSelectorProps {
  search: string;
  onSearch: (value: string) => void;
  clients: Client[];
  selectedClient: Client | null;
  onSelect: (client: Client) => void;
  loading: boolean;
  onClear: () => void;
}

export default function ClientSelector({
  search,
  onSearch,
  clients,
  selectedClient,
  onSelect,
  onClear,
  loading,
}: ClientSelectorProps) {
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const hasSearch = search.trim().length > 0;
  const hasResults = clients.length > 0;

  const handleClientCreated = (client: Client) => {
    onSelect(client);
    onSearch("");
    setCreateModalOpen(false);
  };

  const handleClientUpdated = (client: Client) => {
    onSelect(client);
    setEditModalOpen(false);
  };

  if (selectedClient) {
    return (
      <>
        <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-200">
              <UserRound size={19} />
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="truncate text-sm font-semibold text-neutral-900">
                {selectedClient.name}
              </p>

              <p className="text-xs text-neutral-500">
                {selectedClient.phone ||
                  selectedClient.dni ||
                  "Sin teléfono ni DNI"}
              </p>

              {selectedClient.username && (
                <p className="flex items-center gap-1 truncate text-xs font-medium text-neutral-600">
                  <AtSign size={12} />
                  {selectedClient.username.replace(/^@/, "")}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="rounded-lg p-2 text-neutral-600 transition hover:bg-neutral-200"
              aria-label="Editar clienta"
              title="Editar clienta"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={onClear}
              className="rounded-lg p-2 text-neutral-500 transition hover:bg-neutral-200"
              aria-label="Cambiar clienta"
              title="Cambiar clienta"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <CreateClientModal
          open={editModalOpen}
          client={selectedClient}
          onClose={() => setEditModalOpen(false)}
          onUpdated={handleClientUpdated}
        />
      </>
    );
  }

  return (
    <>
      <div className="relative">
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Buscar por nombre, DNI o teléfono..."
          className="h-12 w-full rounded-xl border border-neutral-200 pl-11 pr-11 text-sm outline-none transition focus:border-neutral-500"
        />

        {loading && (
          <LoaderCircle
            size={18}
            className="absolute right-4 top-1/2 animate-spin text-neutral-400"
          />
        )}

        {hasSearch && (
          <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg">
            {loading ? (
              <div className="flex items-center gap-2 p-4 text-sm text-neutral-500">
                <LoaderCircle size={16} className="animate-spin" />
                Buscando clientas...
              </div>
            ) : (
              <>
                {hasResults ? (
                  clients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => {
                        onSelect(client);
                        onSearch("");
                      }}
                      className="flex w-full items-center gap-3 border-b border-neutral-100 p-3 text-left last:border-0 hover:bg-neutral-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                        <UserRound size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {client.name}
                        </p>

                        <p className="text-xs text-neutral-500">
                          {[client.dni, client.phone]
                            .filter(Boolean)
                            .join(" · ") || "Sin datos adicionales"}
                        </p>

                        {client.username && (
                          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-neutral-600">
                            <AtSign size={11} />
                            {client.username.replace(/^@/, "")}
                          </p>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="p-4 text-sm text-neutral-500">
                    No se encontraron clientas.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="flex w-full items-center gap-3 border-t border-neutral-100 p-4 text-left transition hover:bg-neutral-50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white">
                    <UserPlus size={17} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      Crear cliente
                    </p>
                    <p className="text-xs text-neutral-500">
                      Registrar una nueva clienta
                    </p>
                  </div>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <CreateClientModal
        open={createModalOpen}
        initialValue={search}
        onClose={() => setCreateModalOpen(false)}
        onCreated={handleClientCreated}
      />
    </>
  );
}

