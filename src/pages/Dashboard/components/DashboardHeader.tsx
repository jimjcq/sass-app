

import { dashboardDateFormatter } from "../utils/dashboard.utils";

export default function DashboardHeader() {
  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Buenos días"
      : hour < 19
        ? "Buenas tardes"
        : "Buenas noches";

  return (
    <header>
      <p className="text-sm font-medium capitalize text-neutral-500">
        {dashboardDateFormatter.format(new Date())}
      </p>

      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
        {greeting} 👋
      </h1>

      <p className="mt-1 text-sm text-neutral-500">
        Este es el resumen de tu jornada.
      </p>
    </header>
  );
}
