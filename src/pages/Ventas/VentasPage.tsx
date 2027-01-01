

import { useNavigate } from "react-router-dom";
import { Plus, ReceiptText } from "lucide-react";

import { useSales } from "./hooks/useSales";
import InvoiceHistory from "./components/InvoiceHistory";

export default function VentasPage() {
  const navigate = useNavigate();
  const sales = useSales();

  return (
    <div className="min-h-screen bg-neutral-50 px-3 py-4 sm:px-5 md:p-6">
      <div className="mx-auto max-w-7xl space-y-4">

        {/* ENCABEZADO */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ReceiptText
                size={19}
                className="text-neutral-700"
              />

              <h1 className="text-xl font-bold tracking-tight text-neutral-900">
                Ventas
              </h1>
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              Consulta y administra las boletas registradas.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/ventas/nueva")}
            className="
              inline-flex items-center justify-center gap-2
              rounded-xl bg-neutral-900
              px-4 py-2.5
              text-xs font-semibold text-white
              transition-all duration-150
              hover:bg-neutral-700
              active:scale-[0.98]
            "
          >
            <Plus size={15} />
            Nueva venta
          </button>
        </div>

        {/* HISTORIAL */}
        <InvoiceHistory sales={sales} />

      </div>
    </div>
  );
}

