

import { motion } from "motion/react";

import ClientsHeader from "./components/ClientsHeader";
import ClientsSearch from "./components/ClientsSearch";
import ClientsList from "./components/ClientsList";
import ClientFormModal from "./components/ClientFormModal";
import ClientAdvanceModal from "./components/ClientAdvanceModal";
import { useClients } from "./hooks/useClients";

const ease = [0.22, 1, 0.36, 1] as const;

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.25,
      ease,
      staggerChildren: 0.06,
    },
  },
};

const sectionVariants = {
  hidden: {
    opacity: 0,
    y: 8,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.32,
      ease,
    },
  },
};

export default function ClientesPage() {
  const clients = useClients();

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950">

      <motion.div
        variants={pageVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-7xl space-y-0 md:space-y-6 md:p-8"
      >

        {/* Encabezado */}
        <motion.div
          variants={sectionVariants}
          className="px-4 pt-4 md:px-0 md:pt-0"
        >
          <ClientsHeader onNew={clients.openNew} />
        </motion.div>

        {/* Buscador */}
        <motion.div
          variants={sectionVariants}
          className="sticky top-0 z-20 border-b border-neutral-100 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950 md:static md:border-0 md:bg-transparent md:p-0"
        >
          <ClientsSearch
            value={clients.search}
            onChange={clients.handleSearch}
          />
        </motion.div>

        {/* Error */}
        {clients.error && !clients.showForm && (
          <motion.div
            variants={sectionVariants}
            className="mx-4 my-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 md:mx-0"
          >
            {clients.error}
          </motion.div>
        )}

        {/* Lista */}
        <motion.div
          variants={sectionVariants}
          className="overflow-hidden border-y border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 md:rounded-2xl md:border md:shadow-sm"
        >
          <ClientsList
            clients={clients.clients}
            loading={clients.loading}
            loadingMore={clients.loadingMore}
            hasMore={clients.hasMore}
            observerRef={clients.observerRef}
            onEdit={clients.openEdit}
            onDeactivate={clients.handleDeactivate}
            onDetails={clients.openAdvanceDetails}
          />
        </motion.div>

        {/* Modales */}
        <ClientFormModal
          open={clients.showForm}
          editing={clients.editing}
          form={clients.form}
          setForm={clients.setForm}
          saving={clients.saving}
          error={clients.error}
          onClose={clients.closeForm}
          onSubmit={clients.handleSave}
        />

        <ClientAdvanceModal
          client={clients.selectedClientForAdvances}
          onClose={clients.closeAdvanceDetails}
        />

      </motion.div>
    </main>
  );
}

