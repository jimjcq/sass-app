import ClientsHeader from "./components/ClientsHeader";
import ClientsSearch from "./components/ClientsSearch";
import ClientsList from "./components/ClientsList";
import ClientFormModal from "./components/ClientFormModal";
import ClientAdvanceModal from "./components/ClientAdvanceModal";
import { useClients } from "./hooks/useClients";

export default function ClientesPage() {
  const clients = useClients();

  return (
    <main className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <ClientsHeader onNew={clients.openNew} />

        <ClientsSearch
          value={clients.search}
          onChange={clients.handleSearch}
        />

        {clients.error && !clients.showForm && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {clients.error}
          </div>
        )}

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
