

import { useEffect, useState } from "react";
import {
  X,
  UserRound,
  Phone,
  CreditCard,
  Search,
  LoaderCircle,
  CalendarDays,
  AtSign,
  Fingerprint,
  ChevronDown,
} from "lucide-react";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import {
  createClient,
  updateClient,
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
  client?: Client | null;
  onClose: () => void;
  onCreated?: (client: Client) => void;
  onUpdated?: (client: Client) => void;
}

interface FormData {
  phone: string;
  dni: string;
  name: string;
  birthdayDay: string;
  birthdayMonth: string;
  username: string;
  waId: string;
  bsuid: string;
}

const emptyForm: FormData = {
  phone: "",
  dni: "",
  name: "",
  birthdayDay: "",
  birthdayMonth: "",
  username: "",
  waId: "",
  bsuid: "",
};
function getInitialData(value: string): FormData {
  const clean = value.trim();

  if (/^\d{8}$/.test(clean)) {
    return { ...emptyForm, dni: clean };
  }

  if (/^\+?[\d\s().-]+$/.test(clean) && /\d/.test(clean)) {
    return { ...emptyForm, phone: clean };
  }

  return { ...emptyForm, name: clean };
}
function validatePhone(value: string): {
  valid: boolean;
  message: string;
} {
  const phone = value.trim();

  if (!phone) {
    return {
      valid: false,
      message: "El número de teléfono es obligatorio.",
    };
  }

  try {
    const parsed = parsePhoneNumberFromString(phone, "PE");

    if (!parsed || !parsed.isValid()) {
      return {
        valid: false,
        message: "Ingresa un número de teléfono válido.",
      };
    }

    return {
      valid: true,
      message: "Número válido.",
    };
  } catch {
    return {
      valid: false,
      message: "Ingresa un número de teléfono válido.",
    };
  }
}
function getClientData(client: Client): FormData {
  return {
    phone: client.phone ?? "",
    dni: client.dni ?? "",
    name: client.name ?? "",
    birthdayDay: client.birthdayDay?.toString() ?? "",
    birthdayMonth: client.birthdayMonth?.toString() ?? "",
    username: client.username ?? "",
    waId: client.waId ?? "",
    bsuid: client.bsuid ?? "",
  };
}

const inputClass =
  "h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-neutral-500";

export default function CreateClientModal({
  open,
  initialValue = "",
  client = null,
  onClose,
  onCreated,
  onUpdated,
}: Props) {
  const isEditing = Boolean(client);

  const [form, setForm] = useState<FormData>(emptyForm);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchingDni, setSearchingDni] = useState(false);
  const [reniecMessage, setReniecMessage] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm(
      client ? getClientData(client) : getInitialData(initialValue)
    );

    setTouched({});
    setErrors({});
    setFocused(null);
    setReniecMessage("");
  }, [open, client, initialValue]);

  if (!open) return null;

function updateField(field: keyof FormData, value: string) {
  let normalized = value;

  if (field === "phone") {
    // Permitir números internacionales con +.
    normalized = value
      .replace(/[^\d+]/g, "")
      .replace(/(?!^)\+/g, "");
  }

  if (field === "dni") {
    normalized = value.replace(/\D/g, "");
  }

  if (field === "birthdayDay" || field === "birthdayMonth") {
    normalized = value.replace(/\D/g, "");
  }

  if (field === "username") {
    normalized = value.replace(/^@/, "").replace(/\s/g, "");
  }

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

  if (
    field === "phone" &&
    form.phone.trim() &&
    validatePhone(form.phone).valid
  ) {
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
const phoneValidation = validatePhone(form.phone);

if (!phoneValidation.valid) {
  nextErrors.phone = phoneValidation.message;
}

    if (!form.name.trim()) {
      nextErrors.name = "Los nombres son obligatorios.";
    }

    if (form.dni && !/^\d{8}$/.test(form.dni)) {
      nextErrors.dni = "El DNI debe contener exactamente 8 dígitos.";
    }

    const hasBirthdayDay = Boolean(form.birthdayDay);
    const hasBirthdayMonth = Boolean(form.birthdayMonth);

    if (hasBirthdayDay !== hasBirthdayMonth) {
      nextErrors.birthday =
        "Debes completar tanto el día como el mes.";
    } else if (hasBirthdayDay && hasBirthdayMonth) {
      const day = Number(form.birthdayDay);
      const month = Number(form.birthdayMonth);

      if (
        !Number.isInteger(day) ||
        !Number.isInteger(month) ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31 ||
        (month === 2 && day > 29) ||
        ([4, 6, 9, 11].includes(month) && day > 30)
      ) {
        nextErrors.birthday = "La fecha de cumpleaños no es válida.";
      }
    }

    setErrors(nextErrors);
    setTouched({
      phone: true,
      dni: true,
      name: true,
      birthdayDay: true,
      birthdayMonth: true,
    });

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const data = {
        name: form.name.trim(),
        phone: form.phone,
        dni: form.dni,
        birthdayDay: form.birthdayDay
          ? Number(form.birthdayDay)
          : null,
        birthdayMonth: form.birthdayMonth
          ? Number(form.birthdayMonth)
          : null,
        username: form.username.trim(),
        waId: form.waId.trim(),
        bsuid: form.bsuid.trim(),
      };

      if (client) {
        const updatedClient = await updateClient(client.id, data);
        onUpdated?.(updatedClient);
      } else {
        const newClient = await createClient(data);
        onCreated?.(newClient);
      }

      onClose();
    } catch (error) {
      setErrors((previous) => ({
        ...previous,
        form:
          error instanceof Error
            ? error.message
            : isEditing
              ? "No se pudo actualizar la clienta."
              : "No se pudo crear la clienta.",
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
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              {isEditing ? "Editar cliente" : "Nuevo cliente"}
            </h2>

            <p className="mt-1 text-sm text-neutral-500">
              {isEditing
                ? "Actualiza la información de tu clienta."
                : "Registra los datos de tu clienta."}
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

        <div className="space-y-5 overflow-y-auto px-6 py-6">
          <ClientFormField
            id="new-client-phone"
            name="phone"
            label="Número de teléfono"
            required
            icon={<Phone size={15} />}
            placeholder="987 654 321"
            type="tel"
inputMode="tel"
maxLength={20}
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

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
              <CalendarDays size={15} />
              Cumpleaños
              <span className="text-xs font-normal text-neutral-400">
                (opcional)
              </span>
            </label>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="numeric"
                placeholder="Día"
                maxLength={2}
                value={form.birthdayDay}
                onChange={(event) =>
                  updateField("birthdayDay", event.target.value)
                }
                className={inputClass}
              />

              <select
                value={form.birthdayMonth}
                onChange={(event) =>
                  updateField("birthdayMonth", event.target.value)
                }
                className={inputClass}
              >
                <option value="">Mes</option>
                {[
                  "Enero",
                  "Febrero",
                  "Marzo",
                  "Abril",
                  "Mayo",
                  "Junio",
                  "Julio",
                  "Agosto",
                  "Septiembre",
                  "Octubre",
                  "Noviembre",
                  "Diciembre",
                ].map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>

            {errors.birthday && (
              <p className="text-xs text-red-600">{errors.birthday}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-neutral-700">
              <AtSign size={15} />
              Username de WhatsApp
              <span className="text-xs font-normal text-neutral-400">
                (opcional)
              </span>
            </label>

            <div className="flex h-11 items-center rounded-xl border border-neutral-200 focus-within:border-neutral-500">
              <span className="pl-3 text-sm text-neutral-400">@</span>
              <input
                value={form.username}
                onChange={(event) =>
                  updateField("username", event.target.value)
                }
                placeholder="usuario"
                className="h-full min-w-0 flex-1 rounded-xl px-2 text-sm outline-none"
              />
            </div>
          </div>



<div className="overflow-hidden rounded-xl border border-neutral-200">
  <button
    type="button"
    onClick={() => setShowAdvanced((previous) => !previous)}
    className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition hover:bg-neutral-50"
  >
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600">
        <Fingerprint size={17} />
      </div>

      <div>
        <p className="text-sm font-semibold text-neutral-800">
          Configuración avanzada
        </p>
        <p className="text-xs text-neutral-400">
          Identificadores técnicos de WhatsApp
        </p>
      </div>
    </div>

    <ChevronDown
      size={18}
      className={`shrink-0 text-neutral-400 transition-transform duration-200 ${
        showAdvanced ? "rotate-180" : ""
      }`}
    />
  </button>

  {showAdvanced && (
    <div className="space-y-3 border-t border-neutral-100 bg-neutral-50/70 p-4">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-neutral-600">
          WhatsApp ID (waId)
        </label>
        <input
          value={form.waId}
          onChange={(event) => updateField("waId", event.target.value)}
          placeholder="WhatsApp ID"
          className={inputClass}
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-neutral-600">
          BSUID
        </label>
        <input
          value={form.bsuid}
          onChange={(event) => updateField("bsuid", event.target.value)}
          placeholder="BSUID"
          className={inputClass}
        />
      </div>

      <p className="text-xs text-neutral-400">
        Estos campos son opcionales y se utilizan para vincular
        identificadores de WhatsApp.
      </p>
    </div>
  )}
</div>


          {errors.form && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {errors.form}
            </p>
          )}
        </div>

        <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-neutral-100 bg-neutral-50 px-6 py-4">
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

            {saving
              ? isEditing
                ? "Guardando..."
                : "Creando..."
              : isEditing
                ? "Guardar cambios"
                : "Crear cliente"}
          </button>
        </footer>
      </form>
    </div>
  );
}

