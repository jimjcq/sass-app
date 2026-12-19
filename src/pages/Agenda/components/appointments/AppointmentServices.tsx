

import { Check, LoaderCircle } from "lucide-react";
import type { Service } from "../../../../services/services.service";

interface Props {
  services: Service[];
  selectedIds: number[];
  loading: boolean;
  onToggle: (id: number) => void;
}

const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function AppointmentServices({
  services,
  selectedIds,
  loading,
  onToggle,
}: Props) {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-900">
          Servicios
        </h3>

        <span className="text-xs text-neutral-400">
          {selectedIds.length} seleccionados
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-100 p-6 text-sm text-neutral-400">
          <LoaderCircle size={16} className="animate-spin" />
          Cargando servicios...
        </div>
      ) : services.length === 0 ? (
        <p className="rounded-xl border border-neutral-100 p-5 text-center text-sm text-neutral-400">
          No hay servicios activos disponibles.
        </p>
      ) : (
        <div className="space-y-2">
          {services.map((service) => {
            const selected = selectedIds.includes(service.id);
            const price = Number(service.price);
            const priceMax = Number(service.priceMax ?? service.price);

            return (
              <button
                key={service.id}
                type="button"
                onClick={() => onToggle(service.id)}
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
    </section>
  );
}
