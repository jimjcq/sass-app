

import { useState } from "react";
import {
  X,
  Loader2,
  UserRound,
  Search,
  CheckCircle2,
} from "lucide-react";
import { updateClient } from "../../../services/clients.service";
import { consultarDni } from "../../../services/consultas.service";

interface Props {
  clientId: string;
  clientName: string;
  clientDni: string | null;
  clientPhone: string | null;
  onClose: () => void;
  onContinue: () => void;
}

export default function ConsultClientDataModal({
  clientId,
  clientName,
  clientDni,
  clientPhone,
  onClose,
  onContinue,
}: Props) {
  const [dni, setDni] = useState(clientDni ?? "");
  const [phone, setPhone] = useState(clientPhone ?? "");

  const [reniecName, setReniecName] = useState("");
  const [searchedDni, setSearchedDni] = useState("");

  const [loading, setLoading] = useState(false);
  const [searchingReniec, setSearchingReniec] = useState(false);
  const [error, setError] = useState("");

  async function handleSearchReniec() {
    const cleanDni = dni.trim();

    setError("");
    setReniecName("");
    setSearchedDni("");

    if (!/^\d{8}$/.test(cleanDni)) {
      setError("El DNI debe contener exactamente 8 dígitos.");
      return;
    }

    setSearchingReniec(true);

    try {
      const reniec = await consultarDni(cleanDni);

      if (!reniec.cliente?.trim()) {
        throw new Error("RENIEC no devolvió un nombre válido.");
      }

      setReniecName(reniec.cliente);
      setSearchedDni(cleanDni);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo consultar RENIEC."
      );
    } finally {
      setSearchingReniec(false);
    }
  }

  async function handleContinue() {
    if (loading || searchingReniec) return;

    const cleanDni = dni.trim();
    const cleanPhone = phone.trim();

    const dniChanged = cleanDni !== (clientDni ?? "");
    const phoneChanged = cleanPhone !== (clientPhone ?? "");

    setError("");

    try {
      if (dniChanged && cleanDni) {
        if (!/^\d{8}$/.test(cleanDni)) {
          throw new Error("El DNI debe contener exactamente 8 dígitos.");
        }

        if (searchedDni !== cleanDni || !reniecName) {
          throw new Error("Primero debes buscar el DNI en RENIEC.");
        }
      }

      if (!dniChanged && !phoneChanged) {
        onContinue();
        return;
      }

      setLoading(true);

      const data: {
        dni?: string;
        phone?: string;
        name?: string;
      } = {};

      if (dniChanged && cleanDni) {
        data.dni = cleanDni;
        data.name = reniecName;
      }

      if (phoneChanged && cleanPhone) {
        data.phone = cleanPhone;
      }

      if (Object.keys(data).length > 0) {
        await updateClient(clientId, data);
      }

      onContinue();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron actualizar los datos."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div>
            <h3 className="font-semibold text-neutral-900">
              Datos de la clienta
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Puedes completar o actualizar su información.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading || searchingReniec}
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-white">
              <UserRound size={19} className="text-neutral-600" />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-neutral-500">Clienta actual</p>
              <p className="truncate text-sm font-semibold text-neutral-900">
                {clientName}
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              DNI
            </label>

            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                value={dni}
                onChange={(event) => {
                  setDni(event.target.value.replace(/\D/g, ""));
                  setReniecName("");
                  setSearchedDni("");
                  setError("");
                }}
                placeholder="Ingresa el DNI"
                disabled={loading || searchingReniec}
                className="min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none transition focus:border-neutral-500"
              />

              <button
                type="button"
                onClick={handleSearchReniec}
                disabled={loading || searchingReniec || dni.length !== 8}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-3 py-3 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
              >
                {searchingReniec ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Search size={16} />
                )}
                Buscar RENIEC
              </button>
            </div>

            <p className="mt-1 text-xs text-neutral-400">
              Consulta el DNI para verificar el nombre antes de actualizar.
            </p>

            {reniecName && searchedDni === dni && (
              <div className="mt-3 rounded-xl border border-green-200 bg-green-50 p-3">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-green-700">
                  <CheckCircle2 size={15} />
                  Nombre encontrado en RENIEC
                </div>

                <p className="text-sm font-semibold text-neutral-900">
                  {reniecName}
                </p>

                <p className="mt-1 text-xs text-green-700">
                  Este nombre reemplazará el nombre actual al continuar.
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-neutral-700">
              Celular
            </label>

            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Ingresa el celular"
              disabled={loading}
              className="w-full rounded-xl border border-neutral-200 px-3 py-3 text-sm outline-none transition focus:border-neutral-500"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-neutral-100 p-5">
          <button
            type="button"
            onClick={handleContinue}
            disabled={loading || searchingReniec}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Actualizando datos...
              </>
            ) : (
              "Continuar"
            )}
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={loading || searchingReniec}
            className="w-full rounded-xl px-4 py-2.5 text-sm font-medium text-neutral-500 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            Continuar sin completar datos
          </button>
        </div>
      </div>
    </div>
  );
}

