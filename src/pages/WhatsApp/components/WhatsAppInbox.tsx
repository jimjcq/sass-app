

import {
  MessageCircle,
  Search,
  Inbox,
  MoreVertical,
  Plus,
} from "lucide-react";

import type {
  WhatsAppConnection,
} from "../../../services/whatsapp-connection.service";

interface Props {
  connection: WhatsAppConnection;
  onDisconnect: () => void;
  disconnecting: boolean;
}

export default function WhatsAppInbox({
  connection,
  onDisconnect,
  disconnecting,
}: Props) {
  return (
    <div className="flex h-[calc(100vh-64px)] min-h-[500px] flex-col">

      <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900">
            WhatsApp
          </h1>
          <p className="mt-1 text-xs text-neutral-500">
            Centro de conversaciones
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 sm:flex">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-green-700">
              Conectado
            </span>
          </div>

          <button
            onClick={onDisconnect}
            disabled={disconnecting}
            className="rounded-lg border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
          >
            {disconnecting ? "Desconectando..." : "Desconectar"}
          </button>

          <button
            className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
            title="Más opciones"
          >
            <MoreVertical size={19} />
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 bg-white">

        <aside className="flex w-full flex-col border-r border-neutral-200 md:w-[360px] lg:w-[390px]">

          <div className="border-b border-neutral-100 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-neutral-900">
                Conversaciones
              </h2>

              <button
                className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
                title="Nueva conversación"
              >
                <Plus size={19} />
              </button>
            </div>

            <div className="relative mt-4">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                type="text"
                placeholder="Buscar conversación..."
                disabled
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm outline-none"
              />
            </div>

            <div className="mt-4 flex gap-2">
              <button className="rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white">
                Todas
              </button>

              <button className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs text-neutral-500">
                No leídas
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100">
              <Inbox size={25} className="text-neutral-400" />
            </div>

            <p className="text-sm font-medium text-neutral-800">
              Aún no hay conversaciones
            </p>

            <p className="mt-2 max-w-[230px] text-xs leading-5 text-neutral-400">
              Cuando tus clientas escriban a tu WhatsApp,
              sus conversaciones aparecerán aquí.
            </p>
          </div>
        </aside>

        <main className="hidden flex-1 flex-col items-center justify-center bg-neutral-50 md:flex">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <MessageCircle size={28} className="text-neutral-300" />
          </div>

          <h3 className="mt-5 text-base font-medium text-neutral-700">
            Tus conversaciones, en un solo lugar
          </h3>

          <p className="mt-2 max-w-sm text-center text-sm leading-6 text-neutral-400">
            Selecciona una conversación para visualizar
            los mensajes y responder desde Agenda.
          </p>

          <div className="mt-6 rounded-lg border border-neutral-200 bg-white px-4 py-2">
            <p className="text-xs text-neutral-500">
              {connection.phoneNumber}
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
