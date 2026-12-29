

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AppLayout from "../layouts/AppLayout";

// Páginas
import Dashboard from "../pages/Dashboard/Dashboard";
import PlaceholderPage from "../pages/PlaceholderPage";
import LoginPage from "../pages/Login/LoginPage";
import UsuariosPage from "../pages/Usuarios/UsuariosPage";
import ClientesPage from "../pages/Clientes/ClientesPage";
import ServiciosPage from "../pages/Servicios/ServiciosPage";
import MetodosPagoPage from "../pages/MetodosPago/MetodosPagoPage";
import VentasPage from "../pages/Ventas/VentasPage";
import NuevaVentaPage from "../pages/Ventas/NuevaVentaPage";
import AgendaPage from "../pages/Agenda/AgendaPage";
import WhatsAppPage from "../pages/WhatsApp/WhatsAppPage";
import WhatsAppSettingsPage from "../pages/WhatsApp/WhatsAppSettingsPage";
// Protección de rutas
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* RUTAS PÚBLICAS */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* RUTAS PRIVADAS */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>

            {/* MÓDULOS GENERALES */}
            <Route path="/" element={<Dashboard />} />

            <Route path="/agenda" element={<AgendaPage />} />

            <Route path="/clientes" element={<ClientesPage />} />

            <Route path="/servicios" element={<ServiciosPage />} />

            <Route
              path="/metodos-pago"
              element={<MetodosPagoPage />}
            />

            {/* VENTAS */}
            <Route path="/ventas" element={<VentasPage />} />

            <Route
              path="/ventas/nueva"
              element={<NuevaVentaPage />}
            />

            {/* WHATSAPP */}
            <Route path="/whatsapp" element={<WhatsAppPage />} />

            <Route
              path="/whatsapp/configuracion"
              element={<WhatsAppSettingsPage />}
            />

            {/* CONFIGURACIÓN */}
            <Route
              path="/configuracion"
              element={<PlaceholderPage title="Configuración" />}
            />

            {/* SOLO ADMINISTRADORES */}
            <Route element={<AdminRoute />}>
              <Route
                path="/usuarios"
                element={<UsuariosPage />}
              />
            </Route>

          </Route>
        </Route>

        {/* RUTA NO ENCONTRADA */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

