

import { useState } from "react";
import { LoaderCircle, AlertCircle } from "lucide-react";

import { useWhatsAppConnection } from "./hooks/useWhatsAppConnection";

import WhatsAppConnectionRequired from "./components/WhatsAppConnectionRequired";
import WhatsAppConnectionDetails from "./components/WhatsAppConnectionDetails";

export default function WhatsAppPage() {
  const [editing, setEditing] = useState(false);

  const {
    connection,
    loading,
    saving,
    disconnecting,
    error,
    refresh,
    saveConnection,
    disconnect,
  } = useWhatsAppConnection();

  const handleSave = async (
    data: Parameters<typeof saveConnection>[0]
  ) => {
    await saveConnection(data);
    setEditing(false);
  };

  const handleDisconnect = async () => {
    await disconnect();
    setEditing(false);
  };

  // Cargando conexión
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <LoaderCircle
            size={30}
            className="animate-spin text-neutral-500"
          />

          <p className="text-sm text-neutral-500">
            Consultando conexión...
          </p>
        </div>
      </div>
    );
  }

  // Error al consultar conexión
  if (error && !connection) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <div className="max-w-md text-center">
          <AlertCircle
            size={34}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-semibold text-neutral-900">
            No se pudo cargar WhatsApp
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            {error}
          </p>

          <button
            onClick={() => void refresh()}
            className="mt-5 rounded-xl bg-neutral-900 px-5 py-2.5 text-sm text-white hover:bg-neutral-800"
          >
            Intentar nuevamente
          </button>
        </div>
      </div>
    );
  }

  // Registrar o editar conexión
  if (!connection || editing) {
    return (
      <WhatsAppConnectionRequired
        connection={connection}
        onSave={handleSave}
        onCancel={connection ? () => setEditing(false) : undefined}
        saving={saving}
        error={error}
      />
    );
  }

  // Administrar conexión existente
  return (
    <WhatsAppConnectionDetails
      connection={connection}
      onEdit={() => setEditing(true)}
      onDisconnect={handleDisconnect}
      disconnecting={disconnecting}
      error={error}
    />
  );
}

