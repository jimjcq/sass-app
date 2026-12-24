

import { useEffect, useState } from "react";
import {
  X,
  UserRound,
  Phone,
  CreditCard,
  Search,
  LoaderCircle,
} from "lucide-react";

import {
  createClient,
  type Client,
} from "../../../services/clients.service";

import {
  lookupDni,
  getDniFullName,
} from "../../../services/peruapi.service";

import ClientFormField, {
  type FieldStatus,
} from "./fields/ClientFormField";

interface Props {
  open: boolean;
  initialValue?: string;
  onClose: () => void;
  onCreated: (client: Client) => void;
}

interface FormData {
  phone: string;
  dni: string;
  name: string;
}

function getInitialData(value: string): FormData {
  const clean = value.trim();

  if (/^\d{8}$/.test(clean)) {
    return { phone: "", dni: clean, name: "" };
  }

  if (/^\d{9}$/.test(clean)) {
    return { phone: clean, dni: "", name: "" };
  }

  return { phone: "", dni: "", name: clean };
}

export default function CreateClientModal({
  open,
  initialValue = "",
  onClose,
  onCreated,
}: Props) {
  const [form, setForm] = useState<FormData>({
    phone: "",
    dni: "",
    name: "",
  });

    const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [saving, setSaving] = useState(false);
  const [searchingDni, setSearchingDni] = useState(false);
  const [reniecMessage, setReniecMessage] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm(getInitialData(initialValue));
    setTouched({});
    setErrors({});
    setFocused(null);
    setReniecMessage("");
  }, [open, initialValue]);

  if (!open) return null;

  function updateField(field: keyof FormData, value: string) {
    const normalized =
      field === "phone" || field === "dni"
        ? value.replace(/\D/g, "")
        : value;

    setForm((previous) => ({
      ...previous,
      [field]: normalized,
    }));

    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  }

    function fieldStatus(field: keyof FormData): FieldStatus {
      if (focused === field) return "focused";
      if (touched[field] && errors[field]) return "error";

    if (field === "phone" && /^\d{9}$/.test(form.phone)) {
      return "valid";
    }

    if (field === "dni" && /^\d{8}$/.test(form.dni)) {
      return "valid";
    }

    if (field === "name" && form.name.trim().length >= 3) {
      return "valid";
    }

    return "normal";
  }

  async function handleDniLookup() {
    if (!/^\d{8}$/.test(form.dni)) return;

    setSearchingDni(true);
    setReniecMessage("");

    try {
      const response = await lookupDni(form.dni);
      const fullName = getDniFullName(response);

      if (!fullName) {
        throw new Error("RENIEC no devolvió nombres.");
      }

      setForm((previous) => ({
        ...previous,
        name: fullName,
      }));

      setTouched((previous) => ({
        ...previous,
        name: true,
      }));

      setReniecMessage("Nombres obtenidos correctamente.");
    } catch (error) {
      setReniecMessage(
        error instanceof Error
          ? error.message
          : "No se pudo consultar RENIEC."
      );
    } finally {
      setSearchingDni(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};

    if (!/^9\d{8}$/.test(form.phone)) {
      nextErrors.phone = "Ingresa un celular peruano válido de 9 dígitos.";
    }

    if (!form.name.trim()) {
      nextErrors.name = "Los nombres son obligatorios.";
    }

    if (form.dni && !/^\d{8}$/.test(form.dni)) {
      nextErrors.dni = "El DNI debe contener exactamente 8 dígitos.";
    }

    setErrors(nextErrors);
    setTouched({
      phone: true,
      dni: true,
      name: true,
    });

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const client = await createClient({
        name: form.name.trim(),
        phone: form.phone,
        ...(form.dni ? { dni: form.dni } : {}),
      });

      onCreated(client);
      onClose();
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        form:
          error instanceof Error
            ? error.message
            : "No se pudo crear el cliente.",
      }));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-neutral-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              Nuevo cliente
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Registra los datos de tu cliente.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Cerrar modal"
            className="rounded-xl p-2 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </header>

        <div className="space-y-6 px-6 py-6">
          <ClientFormField
            id="new-client-phone"
            name="phone"
            label="Número de teléfono"
            required
            icon={<Phone size={15} />}
            placeholder="987 654 321"
            type="tel"
            inputMode="numeric"
            maxLength={9}
            value={form.phone}
            status={fieldStatus("phone")}
            error={errors.phone}
            onFocus={() => setFocused("phone")}
            onBlur={() => {
              setFocused(null);
              setTouched((previous) => ({ ...previous, phone: true }));
            }}
            onValueChange={(value) => updateField("phone", value)}
          />

          <ClientFormField
            id="new-client-dni"
            name="dni"
            label="DNI"
            optional
            icon={<CreditCard size={15} />}
            placeholder="DNI de 8 dígitos"
            type="text"
            inputMode="numeric"
            maxLength={8}
            value={form.dni}
            status={fieldStatus("dni")}
            error={errors.dni}
            onFocus={() => setFocused("dni")}
            onBlur={() => {
              setFocused(null);
              setTouched((previous) => ({ ...previous, dni: true }));
            }}
            onValueChange={(value) => {
              updateField("dni", value);
              setReniecMessage("");
            }}
            action={
              <button
                type="button"
                disabled={!/^\d{8}$/.test(form.dni) || searchingDni}
                onClick={handleDniLookup}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-neutral-100 px-3 py-3 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {searchingDni ? (
                  <LoaderCircle size={15} className="animate-spin" />
                ) : (
                  <Search size={15} />
                )}
                RENIEC
              </button>
            }
            hint={reniecMessage || "Consulta los nombres asociados al DNI."}
          />

          <ClientFormField
            id="new-client-name"
            name="name"
            label="Nombres y apellidos"
            required
            icon={<UserRound size={15} />}
            placeholder="Nombres completos"
            type="text"
            value={form.name}
            status={fieldStatus("name")}
            error={errors.name}
            onFocus={() => setFocused("name")}
            onBlur={() => {
              setFocused(null);
              setTouched((previous) => ({ ...previous, name: true }));
            }}
            onValueChange={(value) => updateField("name", value)}
          />

          {errors.form && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errors.form}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-neutral-100 bg-neutral-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl px-4 py-3 text-sm font-semibold text-neutral-600 transition hover:bg-neutral-200 disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={saving || searchingDni}
            className="flex items-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && (
              <LoaderCircle size={16} className="animate-spin" />
            )}
            {saving ? "Creando..." : "Crear cliente"}
          </button>
        </footer>
      </form>
    </div>
  );
}

