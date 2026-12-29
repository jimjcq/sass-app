

import type { PopularService } from "../types/dashboard.types";

interface Props {
  services: PopularService[];
  loading: boolean;
}

export default function PopularServices({
  services,
  loading,
}: Props) {
  const maxCount = services[0]?.count ?? 1;

  return (
    <section className="min-w-0">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-neutral-900 sm:text-base">
          Servicios más solicitados
        </h2>

        <p className="mt-1 text-xs text-neutral-500">
          Según las citas registradas hoy
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 bg-white p-3.5 sm:rounded-2xl sm:p-4">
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
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-xs font-medium text-neutral-700 sm:text-sm">
                    {service.name}
                  </p>

                  <span className="shrink-0 text-xs font-semibold tabular-nums text-neutral-500">
                    {service.count}
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100">
                  <div
                    className="h-full rounded-full bg-neutral-800 transition-all duration-500"
                    style={{
                      width: `${(service.count / maxCount) * 100}%`,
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

