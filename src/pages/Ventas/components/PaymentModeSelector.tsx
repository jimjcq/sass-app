

import {
  Banknote,
  CreditCard,
  ArrowRight,
} from "lucide-react";

export type PaymentMode = "SIMPLE" | "MULTIPLE";

interface Props {
  onSelect: (mode: PaymentMode) => void;
  onClose: () => void;
}

export default function PaymentModeSelector({
  onSelect,
}: Props) {
  return (
    <div>
      <div className="mb-6">
        <h3 className="text-xl font-bold text-neutral-900">
          ¿Cómo realizará el pago?
        </h3>

        <p className="mt-1 text-sm text-neutral-500">
          Selecciona la modalidad de pago de esta venta.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelect("SIMPLE")}
          className="group rounded-2xl border border-neutral-200 p-5 text-left transition hover:border-neutral-900 hover:bg-neutral-50"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <Banknote size={24} />
          </div>

          <h4 className="font-semibold text-neutral-900">
            Pago simple
          </h4>

          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            La clienta paga el importe completo con un solo método.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-neutral-900">
            Seleccionar <ArrowRight size={16} />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelect("MULTIPLE")}
          className="group rounded-2xl border border-neutral-200 p-5 text-left transition hover:border-neutral-900 hover:bg-neutral-50"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
            <CreditCard size={24} />
          </div>

          <h4 className="font-semibold text-neutral-900">
            Pago múltiple
          </h4>

          <p className="mt-2 text-sm leading-relaxed text-neutral-500">
            La clienta divide el pago entre varios métodos.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-neutral-900">
            Seleccionar <ArrowRight size={16} />
          </div>
        </button>
      </div>
    </div>
  );
}

