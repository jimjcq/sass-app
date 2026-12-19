

interface Props {
  count: number;
  totalMin: number;
  totalMax: number;
}

const formatPrice = (value: number) =>
  value.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default function AppointmentSummary({
  count,
  totalMin,
  totalMax,
}: Props) {
  if (count === 0) return null;

  return (
    <section className="rounded-xl bg-neutral-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-neutral-600">
            Total de servicios
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            {count} servicios seleccionados
          </p>
        </div>

        <p className="text-lg font-bold text-neutral-900">
          S/ {formatPrice(totalMin)}
          {totalMax !== totalMin && ` - ${formatPrice(totalMax)}`}
        </p>
      </div>
    </section>
  );
}
