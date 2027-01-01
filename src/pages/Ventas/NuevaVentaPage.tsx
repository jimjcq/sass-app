

import VentasDesktop from "./desktop/VentasDesktop";
import VentasMobile from "./mobile/VentasMobile";
import { useSales } from "./hooks/useSales";

export default function NuevaVentaPage() {
  const sales = useSales();

  return (
    <div className="min-h-screen bg-neutral-50">

      {/* FORMULARIO DESKTOP */}
      <div className="hidden md:block">
        <VentasDesktop sales={sales} />
      </div>

      {/* FORMULARIO MOBILE */}
      <div className="block md:hidden">
        <VentasMobile sales={sales} />
      </div>

    </div>
  );
}

