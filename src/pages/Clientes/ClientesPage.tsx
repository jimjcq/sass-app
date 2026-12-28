

import { motion } from "motion/react";

import ClientsHeader from "./components/ClientsHeader";
import ClientsSearch from "./components/ClientsSearch";
import ClientsList from "./components/ClientsList";
import ClientFormModal from "./components/ClientFormModal";
import ClientAdvanceModal from "./components/ClientAdvanceModal";
import { useClients } from "./hooks/useClients";
import FloatingActionButton from "../../components/FloatingActionButton";
import { UserPlus } from "lucide-react";
const ease = [0.22, 1, 0.36, 1] as const;

const sectionVariants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease,
    },
  },
};

export default function ClientesPage() {
  const clients = useClients();

  return (
    <main className="min-h-screen bg-neutral-50 pb-28 dark:bg-neutral-950">

      <div className="mx-auto w-full max-w-7xl md:p-8">

        {/* Encabezado */}
        <motion.header
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="px-4 pb-4 pt-5 md:px-0 md:pt-0"
        >
          <ClientsHeader onNew={clients.openNew} />
        </motion.header>

        {/* Buscador */}
        <div className="sticky top-0 z-20 border-y border-neutral-100 bg-neutral-50/95 px-4 py-3 backdrop-blur-xl dark:border-neutral-800 dark:bg-neutral-950/95 md:static md:mb-5 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
          <ClientsSearch
            value={clients.search}
            onChange={clients.handleSearch}
          />
        </div>

        {/* Error */}
        {clients.error && !clients.showForm && (
          <div className="mx-4 my-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-950/30 dark:text-red-300 md:mx-0">
            {clients.error}
          </div>
        )}

        {/* Lista */}
        <motion.section
          initial="hidden"
          animate="visible"
          variants={sectionVariants}
          className="overflow-hidden border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 md:rounded-2xl md:border md:shadow-sm"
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
        </motion.section>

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

      </div>
<FloatingActionButton
  actions={[
    {
      label: "Nuevo cliente",
      icon: UserPlus,
      onClick: clients.openNew,
    },
  ]}
/>
    </main>
  );
}

