

import { useEffect, useMemo, useState } from "react";
import {
  X,
  Search,
  CalendarDays,
  Clock3,
  UserRound,
  Check,
  LoaderCircle,
} from "lucide-react";

import {
  lookupClients,
  createClient,
  type Client,
  type ClientFormData,
  type WhatsAppContactMatch,
} from "../../../services/clients.service";import {
  getServices,
  type Service,
} from "../../../services/services.service";

import { createAppointment } from "../../../services/appointments.service";

interface Props {
  date: Date;
  initialTime: string;
  onClose: () => void;
  onCreated: () => void;
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatPrice(value: number | string) {
  return Number(value).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function AppointmentFormModal({
  date,
  initialTime,
  onClose,
  onCreated,
}: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [services, setServices] = useState<Service[]>([]);
const [whatsappContacts, setWhatsappContacts] = useState<
  WhatsAppContactMatch[]
>([]);

const [registeringContact, setRegisteringContact] =
  useState<WhatsAppContactMatch | null>(null);

const [contactForm, setContactForm] = useState<ClientFormData>({
  name: "",
  dni: "",
  phone: "",
  waId: "",
  bsuid: "",
  birthdayDay: null,
  birthdayMonth: null,
});
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] =
    useState<Client | null>(null);

  const [selectedServiceIds, setSelectedServiceIds] =
    useState<number[]>([]);

  const [appointmentDate, setAppointmentDate] = useState(
    formatLocalDate(date)
  );

  const [appointmentTime, setAppointmentTime] =
    useState(initialTime);

  const [loadingData, setLoadingData] = useState(true);
  const [loadingClients, setLoadingClients] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar servicios activos.
  useEffect(() => {
    let cancelled = false;

    const loadServices = async () => {
      try {
        setLoadingData(true);
        setError(null);

        const result = await getServices();

        if (!cancelled) {
          setServices(result.filter((service) => service.isActive));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los servicios."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingData(false);
        }
      }
    };

    loadServices();

    return () => {
      cancelled = true;
    };
  }, []);

// Buscar clientes registrados y contactos de WhatsApp.
useEffect(() => {
  let cancelled = false;

  const term = search.trim();

  const timeout = window.setTimeout(async () => {
    if (!term) {
      setClients([]);
      setWhatsappContacts([]);
      setLoadingClients(false);
      return;
    }

    try {
      setLoadingClients(true);

      const result = await lookupClients(term);

      if (!cancelled) {
        setClients(result.clients);
        setWhatsappContacts(result.whatsappContacts);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron buscar los contactos."
        );
      }
    } finally {
      if (!cancelled) {
        setLoadingClients(false);
      }
    }
  }, 350);

  return () => {
    cancelled = true;
    window.clearTimeout(timeout);
  };
}, [search]);

  const selectedServices = useMemo(
    () =>
      services.filter((service) =>
        selectedServiceIds.includes(service.id)
      ),
    [services, selectedServiceIds]
  );

  const totalPrice = useMemo(() => {
    return selectedServices.reduce(
      (total, service) => ({
        min: total.min + Number(service.price),
        max:
          total.max +
          Number(service.priceMax ?? service.price),
      }),
      { min: 0, max: 0 }
    );
  }, [selectedServices]);

  const toggleService = (serviceId: number) => {
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId]
    );
  };
const handleRegisterContact = async () => {
  if (!contactForm.name?.trim()) {
    setError("Ingresa el nombre de la clienta.");
    return;
  }

  try {
    setSaving(true);
    setError(null);

    const created = await createClient({
      ...contactForm,
      name: contactForm.name.trim(),
      phone: contactForm.phone?.trim() || undefined,
      dni: contactForm.dni?.trim() || undefined,
      waId: contactForm.waId?.trim() || undefined,
      bsuid: contactForm.bsuid?.trim() || undefined,
    });

    // Seleccionar automáticamente la nueva clienta.
    setSelectedClient(created);

    setRegisteringContact(null);
    setContactForm({
      name: "",
      dni: "",
      phone: "",
      waId: "",
      bsuid: "",
      birthdayDay: null,
      birthdayMonth: null,
    });

    setSearch("");
    setClients([]);
    setWhatsappContacts([]);
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "No se pudo registrar la clienta."
    );
  } finally {
    setSaving(false);
  }
};
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError(null);

    if (!selectedClient) {
      setError("Selecciona una clienta.");
      return;
    }

    if (selectedServiceIds.length === 0) {
      setError("Selecciona al menos un servicio.");
      return;
    }

    if (!appointmentDate || !appointmentTime) {
      setError("Selecciona la fecha y hora de la cita.");
      return;
    }

    const [year, month, day] = appointmentDate
      .split("-")
      .map(Number);

    const [hours, minutes] = appointmentTime
      .split(":")
      .map(Number);

    const scheduledDate = new Date(
      year,
      month - 1,
      day,
      hours,
      minutes,
      0,
      0
    );

    if (
      Number.isNaN(scheduledDate.getTime()) ||
      scheduledDate.getFullYear() !== year ||
      scheduledDate.getMonth() !== month - 1 ||
      scheduledDate.getDate() !== day
    ) {
      setError("La fecha seleccionada no es válida.");
      return;
    }

    try {
      setSaving(true);

      await createAppointment({
        clientId: selectedClient.id,
        scheduledAt: scheduledDate.toISOString(),
        serviceIds: selectedServiceIds,
      });

      onCreated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar la cita."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">
              Nueva cita
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              Registra una nueva reserva
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Fecha y hora */}
            <section>
              <h3 className="mb-3 text-sm font-semibold text-neutral-900">
                Fecha y hora
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                    Fecha
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                    />

                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(event) =>
                        setAppointmentDate(event.target.value)
                      }
                      required
                      className="w-full rounded-xl border border-neutral-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-neutral-500">
                    Hora
                  </label>

                  <div className="relative">
                    <Clock3
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                    />

                    <input
                      type="time"
                      value={appointmentTime}
                      onChange={(event) =>
                        setAppointmentTime(event.target.value)
                      }
                      required
                      className="w-full rounded-xl border border-neutral-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-neutral-400"
                    />
                  </div>
                </div>
              </div>
            </section>



{/* Clienta */}
<section>
  <h3 className="mb-3 text-sm font-semibold text-neutral-900">
    Clienta
  </h3>

  {selectedClient ? (
    <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-4">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-white text-neutral-600">
          <UserRound size={19} />
        </div>

        <div>
          <p className="text-sm font-semibold text-neutral-900">
            {selectedClient.name}
          </p>
          <p className="text-xs text-neutral-500">
            {selectedClient.phone || "Sin teléfono registrado"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSelectedClient(null)}
        className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
      >
        Cambiar
      </button>
    </div>
  ) : registeringContact ? (
    <div className="space-y-3 rounded-xl border border-neutral-200 p-4">
      <div>
        <p className="font-semibold text-neutral-900">
          Registrar como clienta
        </p>
        <p className="mt-1 text-xs text-neutral-500">
          Encontramos este contacto en WhatsApp. Revisa sus datos.
        </p>
      </div>

      <label className="block space-y-1 text-sm">
        Nombre *
        <input
          value={contactForm.name}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              name: e.target.value,
            })
          }
          required
          className="w-full rounded-xl border border-neutral-200 p-3 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        Teléfono
        <input
          value={contactForm.phone ?? ""}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              phone: e.target.value,
            })
          }
          className="w-full rounded-xl border border-neutral-200 p-3 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        DNI
        <input
          value={contactForm.dni ?? ""}
          onChange={(e) =>
            setContactForm({
              ...contactForm,
              dni: e.target.value,
            })
          }
          className="w-full rounded-xl border border-neutral-200 p-3 text-base"
        />
      </label>

      <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-500">
        <p>WAID: {contactForm.waId || "No disponible"}</p>
        <p className="mt-1">BSUID: {contactForm.bsuid || "No disponible"}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setRegisteringContact(null)}
          className="flex-1 rounded-xl border px-3 py-2.5 text-sm"
        >
          Volver
        </button>

        <button
          type="button"
          disabled={saving || !contactForm.name.trim()}
          onClick={() => void handleRegisterContact()}
          className="flex-1 rounded-xl bg-neutral-900 px-3 py-2.5 text-sm font-medium text-white disabled:opacity-50"
        >
          {saving ? "Registrando..." : "Registrar y seleccionar"}
        </button>
      </div>
    </div>
  ) : (
    <>
      <div className="relative">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Nombre, teléfono, DNI, WAID o BSUID..."
          className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-base outline-none focus:border-neutral-400"
        />
      </div>

      <div className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-neutral-100">
        {loadingClients ? (
          <div className="flex items-center justify-center gap-2 p-5 text-sm text-neutral-400">
            <LoaderCircle size={16} className="animate-spin" />
            Buscando...
          </div>
        ) : clients.length > 0 ? (
          clients.map((client) => (
            <button
              key={client.id}
              type="button"
              onClick={() => {
                setSelectedClient(client);
                setSearch("");
                setClients([]);
              }}
              className="flex w-full items-center justify-between border-b border-neutral-100 px-4 py-3 text-left last:border-0 hover:bg-neutral-50"
            >
              <div>
                <p className="text-sm font-medium text-neutral-900">
                  {client.name}
                </p>
                <p className="mt-0.5 text-xs text-neutral-500">
                  {client.phone || "Sin teléfono"}
                </p>
              </div>
              <UserRound size={17} className="text-neutral-400" />
            </button>
          ))
        ) : whatsappContacts.length > 0 ? (
          whatsappContacts.map((contact) => (
            <div
              key={contact.id}
              className="border-b border-neutral-100 p-3 last:border-0"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {contact.name || "Contacto sin nombre"}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {contact.phone || "Sin teléfono"}
                  </p>
                  <p className="mt-1 text-xs text-green-700">
                    Contacto de WhatsApp
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setContactForm({
                      name: contact.name ?? "",
                      phone: contact.phone ?? "",
                      dni: "",
                      waId: contact.waId ?? "",
                      bsuid: contact.bsuid ?? "",
                      birthdayDay: null,
                      birthdayMonth: null,
                    });
                    setRegisteringContact(contact);
                    setError(null);
                  }}
                  className="shrink-0 rounded-lg bg-neutral-900 px-3 py-2 text-xs font-medium text-white"
                >
                  Registrar
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 text-center">
            <p className="text-sm text-neutral-500">
              {search.trim()
                ? "No encontramos coincidencias."
                : "Busca una clienta para comenzar."}
            </p>
          </div>
        )}
      </div>
    </>
  )}
</section>


            {/* Servicios */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-neutral-900">
                  Servicios
                </h3>

                <span className="text-xs text-neutral-400">
                  {selectedServiceIds.length} seleccionados
                </span>
              </div>

              {loadingData ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-100 p-6 text-sm text-neutral-400">
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                  Cargando servicios...
                </div>
              ) : services.length === 0 ? (
                <p className="rounded-xl border border-neutral-100 p-5 text-center text-sm text-neutral-400">
                  No hay servicios activos disponibles.
                </p>
              ) : (
                <div className="space-y-2">
                  {services.map((service) => {
                    const selected = selectedServiceIds.includes(
                      service.id
                    );

                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => toggleService(service.id)}
                        className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
                          selected
                            ? "border-neutral-800 bg-neutral-50"
                            : "border-neutral-200 hover:bg-neutral-50"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={`flex size-5 shrink-0 items-center justify-center rounded-md border ${
                              selected
                                ? "border-neutral-900 bg-neutral-900 text-white"
                                : "border-neutral-300"
                            }`}
                          >
                            {selected && <Check size={13} />}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-neutral-900">
                              {service.name}
                            </p>

                            <p className="mt-0.5 text-xs text-neutral-500">
                              {service.durationMinutes} minutos
                            </p>
                          </div>
                        </div>

                        <div className="ml-3 shrink-0 text-right">
                          <p className="text-sm font-semibold text-neutral-900">
                            S/ {formatPrice(service.price)}
                          </p>

                          {service.priceMax !== null &&
                            service.priceMax !== undefined &&
                            Number(service.priceMax) !==
                              Number(service.price) && (
                              <p className="text-xs text-neutral-400">
                                Hasta S/ {formatPrice(service.priceMax)}
                              </p>
                            )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Total */}
            {selectedServices.length > 0 && (
              <section className="rounded-xl bg-neutral-50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-600">
                      Total de servicios
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      {selectedServices.length} servicios seleccionados
                    </p>
                  </div>

                  <p className="text-lg font-bold text-neutral-900">
                    S/ {formatPrice(totalPrice.min)}
                    {totalPrice.max !== totalPrice.min &&
                      ` - ${formatPrice(totalPrice.max)}`}
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* Acciones */}
          <div className="flex gap-3 border-t border-neutral-100 p-5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-50 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                loadingData ||
                !selectedClient ||
                selectedServiceIds.length === 0
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Guardando...
                </>
              ) : (
                "Registrar cita"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
