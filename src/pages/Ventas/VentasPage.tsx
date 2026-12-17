

import { useNavigate } from "react-router-dom";
import { Plus, ReceiptText } from "lucide-react";

import { useSales } from "./hooks/useSales";
import InvoiceHistory from "./components/InvoiceHistory";

export default function VentasPage() {
  const navigate = useNavigate();
  const sales = useSales();

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* ENCABEZADO */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ReceiptText size={25} />
              <h1 className="text-2xl font-bold text-neutral-900">
                Ventas
              </h1>
            </div>

            <p className="mt-1 text-sm text-neutral-500">
              Consulta y administra las boletas registradas.
            </p>
          </div>

          <button
            onClick={() => navigate("/ventas/nueva")}
            className="flex items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700"
          >
            <Plus size={18} />
            Nueva venta
          </button>
        </div>

        {/* HISTORIAL */}
        <InvoiceHistory sales={sales} />

      </div>
    </div>
  );
}

