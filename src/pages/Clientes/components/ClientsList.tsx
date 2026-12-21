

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
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.12 },
  },
};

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
    return (
      <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-3 px-3 py-3 sm:px-4"
          >
            <div className="h-11 w-11 shrink-0 rounded-full bg-neutral-200 dark:bg-neutral-800" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-32 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-24 rounded bg-neutral-100 dark:bg-neutral-800" />
              <div className="h-3 w-36 rounded bg-neutral-100 dark:bg-neutral-800" />
            </div>

            <div className="h-8 w-8 rounded-xl bg-neutral-100 dark:bg-neutral-800" />
          </div>
        ))}
      </div>
    );
  }

  if (!clients.length) {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
          <UsersIcon />
        </div>

        <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">
          No hay clientes para mostrar
        </p>

        <p className="mt-1 text-xs text-neutral-500">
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
          className="h-6"
          aria-hidden="true"
        />
      )}

      {loadingMore && (
        <div className="flex items-center justify-center gap-2 py-4">
          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-700 dark:border-neutral-700 dark:border-t-neutral-200" />
          <span className="text-xs text-neutral-500">
            Cargando más clientes...
          </span>
        </div>
      )}
    </div>
  );
}

function UsersIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-neutral-500"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="10" cy="7" r="4" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

