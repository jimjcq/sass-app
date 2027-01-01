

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
        <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-neutral-200 bg-neutral-50 p-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-200">
              <UserRound size={16} />
            </div>

            <div className="min-w-0 space-y-0.5">
              <p className="break-words text-[12px] font-semibold text-neutral-900">
                {selectedClient.name}
              </p>

              <p className="text-[10px] text-neutral-500">
                {selectedClient.phone ||
                  selectedClient.dni ||
                  "Sin teléfono ni DNI"}
              </p>

              {selectedClient.username && (
                <p className="flex items-center gap-1 truncate text-[10px] text-neutral-500">
                  <AtSign size={10} />
                  {selectedClient.username.replace(/^@/, "")}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-200"
              aria-label="Editar clienta"
              title="Editar clienta"
            >
              <Pencil size={14} />
            </button>

            <button
              type="button"
              onClick={onClear}
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-200"
              aria-label="Cambiar clienta"
              title="Cambiar clienta"
            >
              <X size={15} />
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
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Buscar por nombre, DNI o teléfono..."
          className="
            box-border h-10 w-full rounded-xl
            border border-neutral-200 bg-white
            pl-9 pr-9 text-[12px] text-neutral-900
            outline-none transition
            placeholder:text-neutral-400
            focus:border-neutral-400 focus:ring-2 focus:ring-neutral-100
          "
        />

        {loading && (
          <LoaderCircle
            size={15}
            className="absolute right-3 top-1/2 animate-spin text-neutral-400"
          />
        )}

        {hasSearch && (
          <div className="absolute left-0 right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg">
            {loading ? (
              <div className="flex items-center gap-2 p-3 text-[11px] text-neutral-500">
                <LoaderCircle size={14} className="animate-spin" />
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
                      className="flex w-full items-center gap-2.5 border-b border-neutral-100 p-2.5 text-left last:border-0 transition hover:bg-neutral-50"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-100">
                        <UserRound size={14} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-medium text-neutral-900">
                          {client.name}
                        </p>

                        <p className="text-[10px] text-neutral-500">
                          {[client.dni, client.phone]
                            .filter(Boolean)
                            .join(" · ") || "Sin datos adicionales"}
                        </p>

                        {client.username && (
                          <p className="mt-0.5 flex items-center gap-1 text-[10px] text-neutral-500">
                            <AtSign size={10} />
                            {client.username.replace(/^@/, "")}
                          </p>
                        )}
                      </div>
                    </button>
                  ))
                ) : (
                  <p className="p-3 text-[11px] text-neutral-500">
                    No se encontraron clientas.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setCreateModalOpen(true)}
                  className="flex w-full items-center gap-2.5 border-t border-neutral-100 p-3 text-left transition hover:bg-neutral-50"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white">
                    <UserPlus size={14} />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-neutral-900">
                      Crear cliente
                    </p>

                    <p className="text-[10px] text-neutral-500">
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

