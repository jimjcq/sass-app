

import { memo } from "react";
import type { RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";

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

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 6,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.12,
    },
  },
};

function ClientsList({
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
    return (
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-3 px-4 py-4"
          >
            <div className="h-11 w-11 shrink-0 rounded-full bg-neutral-200 dark:bg-neutral-800" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-32 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-24 rounded bg-neutral-100 dark:bg-neutral-800" />
            </div>

            <div className="h-8 w-8 rounded-lg bg-neutral-100 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
    );
  }

  if (!clients.length) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
          <span className="text-xl">⌕</span>
        </div>

        <p className="font-medium text-neutral-800 dark:text-neutral-200">
          No hay clientes para mostrar
        </p>

        <p className="mt-1 text-sm text-neutral-500">
          Prueba otra búsqueda o registra una clienta.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
        <AnimatePresence initial={false}>
          {clients.map((client) => (
            <motion.div
              key={client.id}
              layout="position"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <ClientCard
                client={client}
                onEdit={onEdit}
                onDeactivate={onDeactivate}
                onDetails={onDetails}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {hasMore && (
        <div
          ref={observerRef}
          className="h-8"
          aria-hidden="true"
        />
      )}

      {loadingMore && (
        <div className="flex items-center justify-center gap-2 py-5">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-800 dark:border-neutral-700 dark:border-t-neutral-200" />
          <span className="text-xs text-neutral-500">
            Cargando más clientes...
          </span>
        </div>
      )}
    </div>
  );
}

export default memo(ClientsList);

