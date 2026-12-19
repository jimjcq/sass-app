

import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  UserPlus,
  LoaderCircle,
  X,
  ArrowLeft,
} from "lucide-react";

import {
  lookupClients,
  createClient,
  type Client,
  type ClientFormData,
} from "../../../../services/clients.service";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

function getIdentifierType(value: string): "phone" | "waId" | null {
  const term = value.trim();

  if (/^@[a-zA-Z0-9._-]+$/.test(term)) return "waId";
  if (/^\+?\d+$/.test(term)) return "phone";

  return null;
}

function isValidSearch(value: string) {
  return getIdentifierType(value) !== null;
}

export default function AppointmentClientSelectorModal({
  open,
  onClose,
  onSelect,
}: Props) {
  const [mode, setMode] = useState<"search" | "register">("search");

  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || mode !== "search") return;

    const term = search.trim();
    let cancelled = false;

    if (!term || !isValidSearch(term)) {
      setClients([]);
      setLoading(false);
      return;
    }

    const timeout = window.setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await lookupClients(term);

        if (!cancelled) {
          setClients(result.clients);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo realizar la búsqueda."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [search, open, mode]);

  useEffect(() => {
    if (!open) {
      setMode("search");
      setSearch("");
      setName("");
      setIdentifier("");
      setClients([]);
      setError(null);
      setLoading(false);
      setSaving(false);
    }
  }, [open]);

  function startRegistration() {
    setIdentifier(search.trim());
    setName("");
    setError(null);
    setMode("register");
  }

  function handleIdentifierChange(value: string) {
    setIdentifier(value.replace(/[^a-zA-Z0-9@+._-]/g, ""));
  }

  async function handleRegister() {
    const cleanName = name.trim();
    const cleanIdentifier = identifier.trim();
    const type = getIdentifierType(cleanIdentifier);

    if (!cleanName) {
      setError("Ingresa el nombre de la clienta.");
      return;
    }

    if (!type) {
      setError("Ingresa un teléfono o WAID válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const data: ClientFormData = {
        name: cleanName,
        phone: type === "phone" ? cleanIdentifier : undefined,
        waId: type === "waId" ? cleanIdentifier : undefined,
        dni: undefined,
        bsuid: undefined,
        birthdayDay: null,
        birthdayMonth: null,
      };

      const created = await createClient(data);

      onSelect(created);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar la clienta."
      );
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  const identifierType = getIdentifierType(identifier);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Encabezado */}
        <header className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div className="flex items-center gap-2">
            {mode === "register" && (
              <button
                type="button"
                onClick={() => {
                  setMode("search");
                  setError(null);
                }}
                className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
                aria-label="Volver"
              >
                <ArrowLeft size={19} />
              </button>
            )}

            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                {mode === "search"
                  ? "Seleccionar clienta"
                  : "Nueva clienta"}
              </h2>
              <p className="text-xs text-neutral-500">
                {mode === "search"
                  ? "Busca por teléfono o WAID."
                  : "Completa los datos de la clienta."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="Cerrar"
          >
            <X size={19} />
          </button>
        </header>

        <div className="p-5">
          {mode === "search" ? (
            <>
              {/* Buscador */}
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                />

                <input
                  autoFocus
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value.replace(
                        /[^a-zA-Z0-9@+._-]/g,
                        ""
                      )
                    )
                  }
                  placeholder="Teléfono o WAID (@...)"
                  className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-neutral-500"
                />
              </div>

              {/* Resultados */}
              <div className="mt-3 max-h-64 overflow-y-auto">
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-neutral-400">
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Buscando...
                  </div>
                ) : !search.trim() ? (
                  <p className="py-8 text-center text-sm text-neutral-400">
                    Ingresa un teléfono o WAID.
                  </p>
                ) : !isValidSearch(search) ? (
                  <p className="py-8 text-center text-sm text-neutral-400">
                    Ingresa un identificador válido.
                  </p>
                ) : clients.length > 0 ? (
                  <div className="divide-y divide-neutral-100">
                    {clients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => onSelect(client)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-neutral-50"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                          <UserRound size={17} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-neutral-900">
                            {client.name}
                          </p>
                          <p className="truncate text-xs text-neutral-500">
                            {[client.phone, client.waId]
                              .filter(Boolean)
                              .join(" · ") || "Sin identificador"}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-neutral-400">
                    No encontramos clientas.
                  </p>
                )}
              </div>

              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}

              <button
                type="button"
                disabled={!isValidSearch(search)}
                onClick={startRegistration}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <UserPlus size={17} />
                Registrar nueva clienta
              </button>
            </>
          ) : (
            <>
              {/* Formulario sencillo */}
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Nombre
                  </label>

                  <input
                    autoFocus
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Nombre de la clienta"
                    className="w-full rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-neutral-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-700">
                    Teléfono o WAID
                  </label>

                  <input
                    value={identifier}
                    onChange={(event) =>
                      handleIdentifierChange(event.target.value)
                    }
                    placeholder="Ej. +51938104243 o @identificador"
                    className="w-full rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-neutral-500"
                  />

                  {identifier && identifierType && (
                    <p className="mt-1.5 text-xs text-neutral-500">
                      Se guardará como{" "}
                      <span className="font-semibold text-neutral-800">
                        {identifierType === "waId" ? "WAID" : "Teléfono"}
                      </span>
                    </p>
                  )}
                </div>

                {error && (
                  <p className="text-sm text-red-600">{error}</p>
                )}

                <button
                  type="button"
                  disabled={
                    saving ||
                    !name.trim() ||
                    !identifierType
                  }
                  onClick={() => void handleRegister()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Registrando...
                    </>
                  ) : (
                    "Registrar y seleccionar"
                  )}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

