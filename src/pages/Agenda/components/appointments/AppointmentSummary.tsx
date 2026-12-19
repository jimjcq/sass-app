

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

    </section>
  );
}
