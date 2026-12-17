

import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import VentasDesktop from "./desktop/VentasDesktop";
import VentasMobile from "./mobile/VentasMobile";
import { useSales } from "./hooks/useSales";

export default function NuevaVentaPage() {
  const navigate = useNavigate();
  const sales = useSales();

  return (
    <div className="min-h-screen bg-neutral-50">

      {/* ENCABEZADO */}
      <div className="px-4 pt-5 md:px-8 md:pt-8">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={() => navigate("/ventas")}
            className="mb-4 flex items-center gap-2 text-sm font-medium text-neutral-500 transition hover:text-neutral-900"
          >
            <ArrowLeft size={17} />
            Volver a ventas
          </button>
        </div>
      </div>

      {/* FORMULARIO */}
      <div className="hidden md:block">
        <VentasDesktop sales={sales} />
      </div>

      <div className="block md:hidden">
        <VentasMobile sales={sales} />
      </div>

    </div>
  );
}
