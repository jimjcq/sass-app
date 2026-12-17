

import { Clock, Plus, LoaderCircle } from "lucide-react";
import type { Service } from "../../../services/services.service";

interface ServiceCatalogProps {
  services: Service[];
  loading: boolean;
  onAdd: (service: Service) => void;
}

export default function ServiceCatalog({
  services,
  loading,
  onAdd,
}: ServiceCatalogProps) {
  if (loading) {
    return (
      <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-neutral-500">
        <LoaderCircle size={19} className="animate-spin" />
        Cargando servicios...
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="flex min-h-48 items-center justify-center text-center text-sm text-neutral-400">
        No hay servicios activos disponibles.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {services.map((service) => (
        <button
          key={service.id}
          type="button"
          onClick={() => onAdd(service)}
          className="group rounded-xl border border-neutral-200 bg-white p-4 text-left transition hover:border-neutral-400 hover:shadow-sm active:scale-[0.99]"
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-neutral-900">
                {service.name}
              </p>
              {service.category && (
                <p className="mt-1 text-xs text-neutral-500">
                  {service.category.name}
                </p>
              )}
            </div>

            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 transition group-hover:bg-neutral-900 group-hover:text-white">
              <Plus size={18} />
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-neutral-400">
            <Clock size={13} />
            {service.durationMinutes} min
          </div>

          <p className="mt-3 text-lg font-bold text-neutral-900">
            S/ {Number(service.price).toFixed(2)}
            {service.priceMax != null &&
              Number(service.priceMax) !== Number(service.price) && (
                <span className="ml-1 text-sm font-medium text-neutral-500">
                  – S/ {Number(service.priceMax).toFixed(2)}
                </span>
              )}
          </p>
        </button>
      ))}
    </div>
  );
}

