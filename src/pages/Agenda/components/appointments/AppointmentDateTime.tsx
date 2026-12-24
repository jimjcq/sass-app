

import { CalendarDays, Clock3 } from "lucide-react";

interface Props {
  date: string;
  time: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
}

const inputClass = `
  block h-12 w-full min-w-0 max-w-full
  appearance-none rounded-xl
  border border-neutral-200 bg-white
  py-3 pl-10 pr-3
  text-base text-neutral-900
  outline-none transition-colors
  focus:border-neutral-400 focus:ring-2 focus:ring-neutral-100
`;

export default function AppointmentDateTime({
  date,
  time,
  onDateChange,
  onTimeChange,
}: Props) {
  return (
    <section className="w-full min-w-0">
      <h3 className="mb-3 text-sm font-semibold text-neutral-900">
        Fecha y hora
      </h3>

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium text-neutral-500">
            Fecha
          </label>

          <div className="relative min-w-0">
            <CalendarDays
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />

            <input
              type="date"
              value={date}
              onChange={(event) => onDateChange(event.target.value)}
              required
              className={inputClass}
            />
          </div>
        </div>

        <div className="min-w-0">
          <label className="mb-1.5 block text-xs font-medium text-neutral-500">
            Hora
          </label>

          <div className="relative min-w-0">
            <Clock3
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />

            <input
              type="time"
              value={time}
              onChange={(event) => onTimeChange(event.target.value)}
              required
              className={inputClass}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

