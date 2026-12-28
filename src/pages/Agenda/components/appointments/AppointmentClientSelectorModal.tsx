

import { useEffect, useState } from "react";
import {
  Search,
  UserRound,
  UserPlus,
  LoaderCircle,
  X,
  ArrowLeft,
  Phone,
  AtSign,
  Check,
  AlertCircle,
  ChevronRight,
} from "lucide-react";

import {
  lookupClients,
  extractWhatsAppName,
  createClient,
  type Client,
  type ClientFormData,
} from "../../../../services/clients.service";


interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (client: Client) => void;
}

function getIdentifierType(
  value: string
): "phone" | "waId" | "username" | null {
  const term = value.trim();

  if (/^@[a-zA-Z0-9._-]+$/.test(term)) return "username";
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
      setError(null);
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

async function startRegistration() {
  const cleanIdentifier = search.trim();

  setIdentifier(cleanIdentifier);
  setName("");
  setError(null);
  setMode("register");

  try {
    const result = await extractWhatsAppName(cleanIdentifier);

    if (result.name) {
      setName(result.name);
    }
  } catch (err) {
    console.error("Error al obtener nombre de WhatsApp:", err);
  }
}  function handleIdentifierChange(value: string) {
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
      setError("Ingresa un teléfono o username válido.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const data: ClientFormData = {
        name: cleanName,
        phone: type === "phone" ? cleanIdentifier : undefined,
        waId: undefined,
        username:
          type === "username"
            ? cleanIdentifier.replace(/^@/, "")
            : undefined,
        bsuid: undefined,
        dni: undefined,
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
      className="fixed inset-0 z-[60] flex items-center justify-center bg-neutral-950/40 p-3 backdrop-blur-[3px] sm:p-5"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-selector-title"
        className="flex max-h-[min(680px,calc(100dvh-24px))] w-full max-w-[460px] flex-col overflow-hidden rounded-[24px] border border-neutral-200/80 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.18)] animate-in fade-in zoom-in-95 duration-200"
        onClick={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {mode === "register" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("search");
                  setError(null);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                aria-label="Volver"
              >
                <ArrowLeft size={19} />
              </button>
            ) : (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
                <UserRound size={19} />
              </div>
            )}

            <div className="min-w-0">
              <h2
                id="client-selector-title"
                className="text-[15px] font-semibold tracking-tight text-neutral-900"
              >
                {mode === "search"
                  ? "Seleccionar clienta"
                  : "Registrar clienta"}
              </h2>

              <p className="mt-0.5 text-xs text-neutral-500">
                {mode === "search"
                  ? "Busca una clienta para su cita."
                  : "Agrega una nueva clienta a tu agenda."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Cerrar"
          >
            <X size={19} />
          </button>
        </header>

        {/* CONTENIDO */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {mode === "search" ? (
            <div className="p-5 sm:p-6">
              {/* BUSCADOR */}
              <div>
                <label
                  htmlFor="client-search"
                  className="mb-2 block text-xs font-medium text-neutral-600"
                >
                  Buscar por teléfono o username
                </label>

                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                  />

                  <input
                    id="client-search"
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
                    placeholder="Ej. 987654321 o @usuario"
                    className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 hover:border-neutral-300 focus:border-neutral-900 focus:bg-white focus:ring-2 focus:ring-neutral-900/5"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-2.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-400 hover:bg-neutral-200 hover:text-neutral-700"
                      aria-label="Limpiar búsqueda"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="mt-2 flex items-center gap-3 text-[11px] text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Phone size={12} />
                    Teléfono
                  </span>
                  <span className="flex items-center gap-1">
                    <AtSign size={12} />
                    Username
                  </span>
                </div>
              </div>

              {/* RESULTADOS */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-xs font-semibold text-neutral-700">
                    {loading
                      ? "Buscando..."
                      : clients.length > 0
                        ? "Resultados"
                        : "Coincidencias"}
                  </p>

                  {!loading && clients.length > 0 && (
                    <span className="text-[11px] text-neutral-400">
                      {clients.length} encontradas
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-400">
                    <LoaderCircle
                      size={17}
                      className="animate-spin"
                    />
                    Buscando clientas...
                  </div>
                ) : !search.trim() ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-200 px-4 py-10 text-center">
                    <div className="flex size-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                      <Search size={19} />
                    </div>

                    <p className="mt-3 text-sm font-medium text-neutral-700">
                      Busca una clienta
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      Ingresa su teléfono o username.
                    </p>
                  </div>
                ) : !isValidSearch(search) ? (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-200/70 bg-amber-50/60 p-3.5">
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-amber-600"
                    />
                    <div>
                      <p className="text-xs font-semibold text-amber-800">
                        Identificador no válido
                      </p>
                      <p className="mt-1 text-xs text-amber-700">
                        Ingresa un número o un username que comience con @.
                      </p>
                    </div>
                  </div>
                ) : error ? (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                ) : clients.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-neutral-200 divide-y divide-neutral-100">
                    {clients.map((client) => (
                      <button
                        key={client.id}
                        type="button"
                        onClick={() => onSelect(client)}
                        className="group flex w-full items-center gap-3 px-3.5 py-3 text-left transition hover:bg-neutral-50 active:bg-neutral-100"
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
                          <UserRound size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-neutral-900">
                            {client.name}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-neutral-500">
                            {client.phone ||
                              (client.username
                                ? `@${client.username.replace(/^@/, "")}`
                                : client.waId || client.bsuid || "Sin identificador")}
                          </p>
                        </div>

                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-300 transition group-hover:bg-neutral-900 group-hover:text-white">
                          <ChevronRight size={17} />
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center rounded-2xl border border-dashed border-neutral-200 px-4 py-8 text-center">
                    <div className="flex size-11 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                      <UserRound size={19} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-neutral-800">
                      No encontramos esta clienta
                    </p>

                    <p className="mt-1 text-xs text-neutral-400">
                      Puedes registrarla para continuar.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 sm:p-6">
              {/* FORMULARIO */}
              <div className="mb-6">
                <p className="text-sm font-semibold text-neutral-900">
                  Datos de la clienta
                </p>
                <p className="mt-1 text-xs text-neutral-500">
                  Solo necesitas su nombre y un identificador para registrarla.
                </p>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="client-name"
                    className="mb-2 block text-xs font-medium text-neutral-700"
                  >
                    Nombre completo
                  </label>

                  <input
                    id="client-name"
                    autoFocus
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ej. María Fernanda"
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="client-identifier"
                    className="mb-2 block text-xs font-medium text-neutral-700"
                  >
                    Teléfono o username
                  </label>

                  <input
                    id="client-identifier"
                    value={identifier}
                    onChange={(event) =>
                      handleIdentifierChange(event.target.value)
                    }
                    placeholder="987654321 o @usuario"
                    className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/5"
                  />

                  {identifier && identifierType && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700">
                      <Check size={14} />
                      Se registrará como{" "}
                      <span className="font-semibold">
                        {identifierType === "username"
                          ? "Username"
                          : "Teléfono"}
                      </span>
                    </p>
                  )}

                  {!identifierType && identifier && (
                    <p className="mt-2 text-xs text-amber-600">
                      Ingresa un número válido o un username que comience con @.
                    </p>
                  )}
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <AlertCircle
                      size={16}
                      className="mt-0.5 shrink-0"
                    />
                    {error}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        {mode === "search" ? (
          <footer className="shrink-0 border-t border-neutral-100 bg-neutral-50/70 p-4 sm:px-6">
            <button
              type="button"
              disabled={!isValidSearch(search) || loading}
              onClick={startRegistration}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-800 transition hover:border-neutral-300 hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <UserPlus size={17} />
              Registrar nueva clienta
            </button>
          </footer>
        ) : (
          <footer className="flex shrink-0 gap-2 border-t border-neutral-100 bg-neutral-50/70 p-4 sm:px-6">
            <button
              type="button"
              onClick={() => {
                setMode("search");
                setError(null);
              }}
              disabled={saving}
              className="h-11 flex-1 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={saving || !name.trim() || !identifierType}
              onClick={() => void handleRegister()}
              className="flex h-11 flex-[1.5] items-center justify-center gap-2 rounded-xl bg-neutral-900 text-sm font-semibold text-white transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-neutral-300"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <UserPlus size={17} />
                  Registrar y seleccionar
                </>
              )}
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}

