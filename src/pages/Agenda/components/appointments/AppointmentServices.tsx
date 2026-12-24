

import { useState } from "react";
import { Plus, Check, LoaderCircle } from "lucide-react";
import type { Service } from "../../../../services/services.service";
import AppointmentServicesModal from "./AppointmentServicesModal";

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
  const [modalOpen, setModalOpen] = useState(false);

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

  return (
    <section className="w-full min-w-0">
      <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-neutral-900">
          Servicios
        </h3>

        <span className="shrink-0 text-xs text-neutral-400">
          {selectedIds.length} seleccionados
        </span>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-100 p-6 text-sm text-neutral-400">
          <LoaderCircle size={16} className="animate-spin" />
          Cargando servicios...
        </div>
      ) : (
        <div className="w-full min-w-0 rounded-xl border border-neutral-200 p-3 sm:p-4">
          {selectedServices.length === 0 ? (
            <div className="py-4 text-center">
              <p className="text-sm text-neutral-500">
                Todavía no has seleccionado servicios.
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Agrega uno o varios servicios para continuar.
              </p>
            </div>
          ) : (
            <div className="min-w-0 divide-y divide-neutral-100">
              {selectedServices.map((service) => {
                const price = Number(service.price);
                const priceMax = Number(
                  service.priceMax ?? service.price
                );

                return (
                  <div
                    key={service.id}
                    className="flex min-w-0 items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <Check
                        size={16}
                        className="shrink-0 text-neutral-500"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {service.name}
                        </p>
                        <p className="text-xs text-neutral-400">
                          {service.durationMinutes} minutos
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="whitespace-nowrap text-sm font-semibold text-neutral-900">
                        S/ {formatPrice(price)}
                      </p>

                      {priceMax !== price && (
                        <p className="whitespace-nowrap text-xs text-neutral-400">
                          Hasta S/ {formatPrice(priceMax)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-3 border-t border-neutral-100 pt-3">
            <div className="mb-3 flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-medium text-neutral-500">
                Total de servicios
              </span>

              <span className="break-words text-sm font-bold text-neutral-900 sm:text-right">
                S/ {formatPrice(totalMin)}
                {totalMax !== totalMin && (
                  <span className="font-medium text-neutral-500">
                    {" "}– S/ {formatPrice(totalMax)}
                  </span>
                )}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="
                flex min-h-12 w-full min-w-0
                items-center justify-center gap-2
                rounded-xl border border-neutral-200
                px-3 py-3
                text-sm font-semibold text-neutral-700
                transition-colors
                hover:bg-neutral-50 active:bg-neutral-100
              "
            >
              <Plus size={17} className="shrink-0" />
              <span className="text-center">
                {selectedServices.length > 0
                  ? "Agregar o modificar servicios"
                  : "Agregar servicios"}
              </span>
            </button>
          </div>
        </div>
      )}

      <AppointmentServicesModal
        open={modalOpen}
        services={services}
        selectedIds={selectedIds}
        loading={loading}
        onToggle={onToggle}
        onClose={() => setModalOpen(false)}
      />
    </section>
  );
}

