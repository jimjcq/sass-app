

import ClientsHeader from "./components/ClientsHeader";
import ClientsSearch from "./components/ClientsSearch";
import ClientsList from "./components/ClientsList";
import ClientFormModal from "./components/ClientFormModal";
import ClientAdvanceModal from "./components/ClientAdvanceModal";
import { useClients } from "./hooks/useClients";

export default function ClientesPage() {
  const clients = useClients();

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950">

      <div className="mx-auto w-full max-w-7xl space-y-0 md:space-y-6 md:p-8">

        {/* Encabezado */}
        <div className="px-4 pt-4 md:px-0 md:pt-0">
          <ClientsHeader onNew={clients.openNew} />
        </div>

        {/* Buscador */}
        <div className="sticky top-0 z-20 border-b border-neutral-100 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-950 md:static md:border-0 md:bg-transparent md:p-0">
          <ClientsSearch
            value={clients.search}
            onChange={clients.handleSearch}
          />
        </div>

        {/* Error */}
        {clients.error && !clients.showForm && (
          <div className="mx-4 my-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 md:mx-0">
            {clients.error}
          </div>
        )}

        {/* Lista */}
        <div className="overflow-hidden border-y border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900 md:rounded-2xl md:border md:shadow-sm">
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
        </div>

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
    </main>
  );
}

