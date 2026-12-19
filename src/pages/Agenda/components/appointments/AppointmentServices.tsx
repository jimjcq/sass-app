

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
      ) : (
        <div className="rounded-xl border border-neutral-200 p-4">
          {selectedServices.length === 0 ? (
            <div className="py-3 text-center">
              <p className="text-sm text-neutral-500">
                Todavía no has seleccionado servicios.
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Agrega uno o varios servicios para continuar.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedServices.map((service) => {
                const price = Number(service.price);
                const priceMax = Number(
                  service.priceMax ?? service.price
                );

                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Check
                        size={15}
                        className="shrink-0 text-neutral-500"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-neutral-900">
                          {service.name}
                        </p>
                        <p className="text-xs text-neutral-400">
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
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 border-t border-neutral-100 pt-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500">
                Total de servicios
              </span>

              <span className="text-sm font-bold text-neutral-900">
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
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 px-4 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50"
            >
              <Plus size={17} />
              {selectedServices.length > 0
                ? "Agregar o modificar servicios"
                : "Agregar servicios"}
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

