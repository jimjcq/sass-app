

import { Sparkles } from "lucide-react";
import type { PopularService } from "../types/dashboard.types";

interface Props {
  services: PopularService[];
  loading: boolean;
}

export default function PopularServices({
  services,
  loading,
}: Props) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="font-semibold text-neutral-900">
          Servicios más solicitados
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          Según las citas registradas hoy
        </p>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-4">
        {loading ? (
          <p className="py-6 text-center text-sm text-neutral-400">
            Cargando...
          </p>
        ) : services.length === 0 ? (
          <p className="py-6 text-center text-sm text-neutral-400">
            Todavía no hay servicios registrados hoy.
          </p>
        ) : (
          <div className="space-y-4">
            {services.map((service) => (
              <div key={service.name}>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-neutral-700">
                    {service.name}
                  </p>
                  <span className="text-xs font-semibold text-neutral-500">
                    {service.count}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="h-full rounded-full bg-neutral-800 transition-all"
                    style={{
                      width: `${
                        (service.count / services[0].count) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
