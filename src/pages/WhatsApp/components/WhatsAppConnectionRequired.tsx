

import { useEffect, useState } from "react";
import {
  MessageCircle,
  ShieldCheck,
  Save,
  LoaderCircle,
  Eye,
  EyeOff,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

import type {
  WhatsAppConnection,
  WhatsAppConnectionFormData,
} from "../../../services/whatsapp-connection.service";

interface Props {
  connection: WhatsAppConnection | null;
  onSave: (data: WhatsAppConnectionFormData) => Promise<void>;
  onCancel?: () => void;
  saving: boolean;
  error: string | null;
}

const emptyForm = {
  wabaId: "",
  phoneNumberId: "",
  businessId: "",
  appId: "",
  phoneNumber: "",
  verifiedName: "",
  accessToken: "",
};

export default function WhatsAppConnectionRequired({
  connection,
  onSave,
  onCancel,
  saving,
  error,
}: Props) {
  const [showToken, setShowToken] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    setForm({
      wabaId: connection?.wabaId ?? "",
      phoneNumberId: connection?.phoneNumberId ?? "",
      businessId: connection?.businessId ?? "",
      appId: connection?.appId ?? "",
      phoneNumber: connection?.phoneNumber ?? "",
      verifiedName: connection?.verifiedName ?? "",
      accessToken: "",
    });
  }, [connection]);

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSuccess("");

    try {
      const data: WhatsAppConnectionFormData = {
        wabaId: form.wabaId.trim(),
        phoneNumberId: form.phoneNumberId.trim(),
        businessId: form.businessId.trim() || null,
        appId: form.appId.trim() || null,
        phoneNumber: form.phoneNumber.trim(),
        verifiedName: form.verifiedName.trim() || null,
        accessToken: form.accessToken.trim(),
      };

      await onSave(data);
      setSuccess("Los datos se guardaron correctamente.");

      setForm((current) => ({
        ...current,
        accessToken: "",
      }));
    } catch {
      // El error se muestra desde las props.
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-500 focus:ring-2 focus:ring-neutral-100";

  return (
    <main className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-3xl space-y-6">

        <div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="mb-5 inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900"
            >
              <ArrowLeft size={17} />
              Volver a la conexión
            </button>
          )}

          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-green-50">
              <MessageCircle size={25} className="text-green-600" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-neutral-900">
                {connection ? "Editar conexión" : "Conectar WhatsApp"}
              </h1>

              <p className="mt-1 text-sm text-neutral-500">
                Configura las credenciales de WhatsApp Business.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
        >
          <div className="border-b border-neutral-100 p-5 md:p-6">
            <h2 className="font-semibold text-neutral-900">
              Credenciales de Meta
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              Introduce los datos de tu aplicación de WhatsApp Cloud API.
            </p>
          </div>

          <div className="space-y-5 p-5 md:p-6">

            <div>
              <label className="text-sm font-medium text-neutral-700">
                WhatsApp Business Account ID (WABA ID)
              </label>

              <input
                required
                value={form.wabaId}
                onChange={(e) => updateField("wabaId", e.target.value)}
                placeholder="Ej. 123456789012345"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-neutral-700">
                Phone Number ID
              </label>

              <input
                required
                value={form.phoneNumberId}
                onChange={(e) =>
                  updateField("phoneNumberId", e.target.value)
                }
                placeholder="ID del número de WhatsApp"
                className={inputClass}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-neutral-700">
                  Business ID
                </label>

                <input
                  value={form.businessId}
                  onChange={(e) =>
                    updateField("businessId", e.target.value)
                  }
                  placeholder="Opcional"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700">
                  App ID
                </label>

                <input
                  value={form.appId}
                  onChange={(e) =>
                    updateField("appId", e.target.value)
                  }
                  placeholder="Opcional"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-neutral-700">
                  Número de WhatsApp
                </label>

                <input
                  required
                  value={form.phoneNumber}
                  onChange={(e) =>
                    updateField("phoneNumber", e.target.value)
                  }
                  placeholder="+51 999 999 999"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-neutral-700">
                  Nombre verificado
                </label>

                <input
                  value={form.verifiedName}
                  onChange={(e) =>
                    updateField("verifiedName", e.target.value)
                  }
                  placeholder="Nombre del negocio"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-neutral-700">
                Access Token
              </label>

              <div className="relative mt-1.5">
                <input
                  required={!connection}
                  type={showToken ? "text" : "password"}
                  value={form.accessToken}
                  onChange={(e) =>
                    updateField("accessToken", e.target.value)
                  }
                  placeholder={
                    connection
                      ? "Vacío para conservar el token actual"
                      : "Pega aquí tu token de Meta"
                  }
                  className={`${inputClass} mt-0 pr-12`}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() => setShowToken((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                  aria-label={showToken ? "Ocultar token" : "Mostrar token"}
                >
                  {showToken ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {connection && (
                <p className="mt-2 text-xs text-neutral-500">
                  No necesitas introducir nuevamente el token si no deseas
                  reemplazarlo.
                </p>
              )}

              <p className="mt-2 text-xs text-neutral-400">
                El token se envía al servidor y se almacena cifrado.
              </p>
            </div>
          </div>

          <div className="border-t border-neutral-100 bg-neutral-50 p-5 md:p-6">

            {error && (
              <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {success && (
              <p className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {success}
              </p>
            )}

            <div className="flex flex-col justify-end gap-3 sm:flex-row">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={saving}
                  className="rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-50"
                >
                  Cancelar
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : connection ? (
                  <RefreshCw size={17} />
                ) : (
                  <Save size={17} />
                )}

                {saving
                  ? "Guardando..."
                  : connection
                    ? "Guardar cambios"
                    : "Guardar conexión"}
              </button>
            </div>
          </div>
        </form>

        <div className="flex gap-3 rounded-xl border border-neutral-200 bg-white p-4">
          <ShieldCheck
            size={20}
            className="mt-0.5 shrink-0 text-neutral-500"
          />

          <div>
            <p className="text-sm font-medium text-neutral-800">
              Seguridad de tus credenciales
            </p>

            <p className="mt-1 text-xs leading-5 text-neutral-500">
              Las credenciales se almacenan en el servidor. Guardar los
              datos no verifica automáticamente el número con Meta.
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}

