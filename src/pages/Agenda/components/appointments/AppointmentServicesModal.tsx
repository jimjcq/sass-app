
import { useMemo, useState } from "react";
import {
  Check,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";
import type { Service } from "../../../../services/services.service";

interface Props {
  open: boolean;
  services: Service[];
  selectedIds: number[];
  loading: boolean;
  onToggle: (id: number) => void;
  onClose: () => void;
}

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function AppointmentServicesModal({
  open,
  services,
  selectedIds,
  loading,
  onToggle,
  onClose,
}: Props) {
  const [search, setSearch] = useState("");

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return services;

    return services.filter((service) =>
      service.name.toLowerCase().includes(term)
    );
  }, [services, search]);

  const selectedServices = services.filter((service) =>
    selectedIds.includes(service.id)
  );

  const totalMin = selectedServices.reduce(
    (total, service) => total + Number(service.price),
    0
  );

  const totalMax = selectedServices.reduce(
    (total, service) =>
      total + Number(service.priceMax ?? service.price),
    0
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Seleccionar servicios
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500">
              Puedes seleccionar varios servicios.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100"
          >
            <X size={19} />
          </button>
        </div>

        {/* Buscador */}
        <div className="border-b border-neutral-100 p-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />

            <input
              autoFocus
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar servicio..."
              className="w-full rounded-xl border border-neutral-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-neutral-500"
            />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-neutral-500">
              {filteredServices.length} servicios disponibles
            </span>

            <span className="text-xs font-semibold text-neutral-700">
              {selectedIds.length} seleccionados
            </span>
          </div>
        </div>

        {/* Lista de servicios */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-400">
              <LoaderCircle size={18} className="animate-spin" />
              Cargando servicios...
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-neutral-600">
                No se encontraron servicios.
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Intenta con otro nombre.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredServices.map((service) => {
                const selected = selectedIds.includes(service.id);
                const price = Number(service.price);
                const priceMax = Number(
                  service.priceMax ?? service.price
                );

                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => onToggle(service.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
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
                            : "border-neutral-300 bg-white"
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

                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-neutral-900">
                        S/ {formatPrice(price)}
                      </p>

                      {priceMax !== price && (
                        <p className="text-xs text-neutral-400">
                          Hasta S/ {formatPrice(priceMax)}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Resumen y confirmación */}
        <div className="border-t border-neutral-100 bg-white p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-neutral-500">
                {selectedServices.length} servicios seleccionados
              </p>

              <p className="mt-0.5 text-base font-bold text-neutral-900">
                S/ {formatPrice(totalMin)}
                {totalMax !== totalMin && (
                  <span className="text-sm font-medium text-neutral-500">
                    {" "}– S/ {formatPrice(totalMax)}
                  </span>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900"
            >
              Limpiar búsqueda
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            Confirmar selección
          </button>
        </div>
      </div>
    </div>
  );
}

