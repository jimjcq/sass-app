import type { RefObject } from "react";
import type { Client } from "../../../services/clients.service";
import ClientCard from "./ClientCard";

interface Props {
  clients: Client[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  observerRef: RefObject<HTMLDivElement | null>;
  onEdit: (client: Client) => void;
  onDeactivate: (client: Client) => void;
  onDetails: (client: Client) => void;
}

export default function ClientsList({
  clients,
  loading,
  loadingMore,
  hasMore,
  observerRef,
  onEdit,
  onDeactivate,
  onDetails,
}: Props) {
  if (loading && clients.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">Cargando clientes...</p>;
  }

  if (!clients.length) {
    return (
      <div className="rounded-2xl border border-dashed border-neutral-300 py-12 text-center">
        <p className="font-medium text-neutral-700">No hay clientes para mostrar</p>
        <p className="mt-1 text-sm text-neutral-500">Prueba otra búsqueda o registra una clienta.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
            onEdit={onEdit}
            onDeactivate={onDeactivate}
            onDetails={onDetails}
          />
        ))}
      </div>

      {hasMore && <div ref={observerRef} className="h-8" />}

      {loadingMore && (
        <p className="py-4 text-center text-sm text-neutral-500">Cargando más clientes...</p>
      )}
    </>
  );
}
