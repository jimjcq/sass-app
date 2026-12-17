


interface Props {
  title: string;
}

export default function PlaceholderPage({ title }: Props) {
  return (
    <div className="p-5 md:p-8">
      <p className="text-sm text-neutral-500">Agenda</p>
      <h1 className="mt-1 text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-sm text-neutral-500">
        Este módulo estará disponible próximamente.
      </p>
    </div>
  );
}
