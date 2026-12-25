

import { ReceiptText, Wallet, TrendingUp } from "lucide-react";

export default function EconomicSummary() {
  const items = [
    { label: "Ventas realizadas", icon: ReceiptText },
    { label: "Dinero recibido", icon: Wallet },
    { label: "Saldo pendiente", icon: TrendingUp },
  ];

  return (
    <section>
      <div className="mb-3">
        <h2 className="font-semibold text-neutral-900">
          Resumen económico
        </h2>
        <p className="mt-1 text-xs text-neutral-500">
          Resumen de los movimientos de hoy
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-dashed border-neutral-300 bg-white p-4"
            >
              <div className="flex items-center gap-2 text-neutral-400">
                <Icon size={17} />
                <p className="text-xs font-medium">{item.label}</p>
              </div>

              <p className="mt-3 text-xl font-semibold text-neutral-300">
                Por integrar
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
