

import {
  ShoppingCart,
  Trash2,
  Minus,
  Plus,
  UserRound,
  Wallet,
} from "lucide-react";

import { useSales } from "../hooks/useSales";

import ClientSelector from "../components/ClientSelector";
import ServiceCatalog from "../components/ServiceCatalog";
import PaymentModal from "../components/PaymentModal";
import ServicePriceInput from "../components/ServicePriceInput";
import InvoiceSummaryModal from "../components/InvoiceSummaryModal";

interface Props {
  sales: ReturnType<typeof useSales>;
}

export default function VentasDesktop({ sales }: Props) {
  return (
    <div className="min-h-screen bg-neutral-50 px-6 py-5 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* ENCABEZADO */}
        <header className="mb-5">
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">
            Nueva venta
          </h1>

          <p className="mt-1 text-xs text-neutral-500">
            Registra servicios y procesa los pagos de tus clientas.
          </p>
        </header>

        <div className="grid grid-cols-[minmax(0,1fr)_340px] gap-4">

          {/* COLUMNA PRINCIPAL */}
          <section className="min-w-0 space-y-3">

            {/* CLIENTA */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="mb-3 flex items-center gap-2">
                <UserRound size={16} className="text-neutral-700" />

                <h2 className="text-sm font-semibold text-neutral-900">
                  Seleccionar clienta
                </h2>
              </div>

              <ClientSelector
                search={sales.clientSearch}
                onSearch={sales.setClientSearch}
                clients={sales.clients}
                selectedClient={sales.selectedClient}
                onSelect={sales.selectClient}
                onClear={sales.clearSelectedClient}
                loading={sales.loadingClients}
              />
            </div>

            {/* SERVICIOS */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-neutral-900">
                Servicios disponibles
              </h2>

              <ServiceCatalog
                services={sales.services}
                searchResults={sales.searchResults}
                catalogServices={sales.catalogServices}
                loading={sales.loadingServices}
                loadingCatalog={sales.loadingCatalog}
                loadingMoreCatalog={sales.loadingMoreCatalog}
                hasMoreCatalog={sales.hasMoreCatalog}
                search={sales.serviceSearch}
                onSearch={sales.setServiceSearch}
                onAdd={sales.addService}
                onLoadMore={sales.loadMoreCatalog}
              />
            </div>

            {/* ERROR */}
            {sales.error && (
              <p className="rounded-xl bg-red-50 p-3 text-xs text-red-600">
                {sales.error}
              </p>
            )}
          </section>

          {/* RESUMEN DE VENTA */}
          <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-4">

            <div className="mb-4 flex items-center gap-2">
              <ShoppingCart size={17} className="text-neutral-700" />

              <h2 className="text-sm font-semibold text-neutral-900">
                Resumen de venta
              </h2>

              <span className="ml-auto rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium text-neutral-600">
                {sales.itemCount}
              </span>
            </div>

            {/* CARRITO VACÍO */}
            {sales.cart.length === 0 ? (
              <div className="flex min-h-36 flex-col items-center justify-center text-center text-xs text-neutral-400">
                <ShoppingCart size={23} />

                <p className="mt-2">
                  Agrega servicios para comenzar.
                </p>
              </div>
            ) : (
              <div className="space-y-3">

                {sales.cart.map((item) => (
                  <div
                    key={item.service.id}
                    className="border-b border-neutral-100 pb-3 last:border-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 text-xs font-semibold text-neutral-900">
                        {item.service.name}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          sales.removeService(item.service.id)
                        }
                        className="shrink-0 rounded-md p-1 text-neutral-400 transition hover:bg-red-50 hover:text-red-500"
                        aria-label="Eliminar servicio"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-2">

                      {/* CANTIDAD */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            sales.changeQuantity(
                              item.service.id,
                              item.quantity - 1
                            )
                          }
                          className="rounded-lg border border-neutral-200 p-1.5 transition hover:bg-neutral-50"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus size={12} />
                        </button>

                        <span className="min-w-4 text-center text-xs font-medium text-neutral-800">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            sales.changeQuantity(
                              item.service.id,
                              item.quantity + 1
                            )
                          }
                          className="rounded-lg border border-neutral-200 p-1.5 transition hover:bg-neutral-50"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* PRECIO */}
                      <div className="flex min-w-0 flex-col items-end gap-1">
                        <ServicePriceInput
                          price={item.price}
                          minPrice={Number(item.service.price)}
                          maxPrice={
                            item.service.priceMax != null
                              ? Number(item.service.priceMax)
                              : Number(item.service.price)
                          }
                          onChange={(price) =>
                            sales.updateServicePrice(
                              item.service.id,
                              price
                            )
                          }
                        />

                        <span className="text-[10px] text-neutral-400">
                          Subtotal: S/{" "}
                          {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ADELANTO DE LA CLIENTA */}
            {sales.selectedClient && (
              <div className="mt-4 rounded-xl border border-neutral-200 p-3">
                <div className="flex items-center gap-2">
                  <Wallet size={14} className="text-neutral-500" />

                  <span className="text-xs font-semibold text-neutral-800">
                    Saldo de adelantos
                  </span>
                </div>

                {sales.loadingAdvance ? (
                  <p className="mt-2 text-xs text-neutral-400">
                    Consultando saldo disponible...
                  </p>
                ) : (
                  <>
                    <p className="mt-2 text-base font-bold text-neutral-900">
                      S/ {sales.advanceBalance.toFixed(2)}
                    </p>

                    {sales.advanceBalance > 0 && sales.total > 0 && (
                      <label className="mt-3 flex cursor-pointer items-start gap-2 border-t border-neutral-100 pt-3">
                        <input
                          type="checkbox"
                          checked={sales.useAdvance}
                          onChange={sales.toggleAdvance}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900"
                        />

                        <span className="text-[11px] text-neutral-700">
                          Utilizar adelanto para esta venta
                        </span>
                      </label>
                    )}

                    {sales.useAdvance && sales.advanceToUse > 0 && (
                      <div className="mt-3 rounded-lg bg-neutral-50 p-2.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-neutral-500">
                            Adelanto aplicado
                          </span>

                          <span className="font-semibold text-green-700">
                            - S/ {sales.advanceToUse.toFixed(2)}
                          </span>
                        </div>

                        <div className="mt-2 flex justify-between text-[10px] text-neutral-500">
                          <span>Saldo restante</span>

                          <span>
                            S/{" "}
                            {(
                              sales.advanceBalance - sales.advanceToUse
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TOTALES */}
            <div className="mt-4 border-t border-neutral-100 pt-3">

              <div className="flex justify-between">
                <span className="text-xs text-neutral-500">
                  Subtotal
                </span>

                <span className="text-xs font-medium text-neutral-900">
                  S/ {sales.total.toFixed(2)}
                </span>
              </div>

              {sales.advanceToUse > 0 && (
                <div className="mt-2 flex justify-between">
                  <span className="text-xs text-neutral-500">
                    Adelanto aplicado
                  </span>

                  <span className="text-xs font-medium text-green-700">
                    - S/ {sales.advanceToUse.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="mt-3 flex justify-between border-t border-neutral-100 pt-3">
                <span className="text-xs font-semibold text-neutral-700">
                  Pendiente de pago
                </span>

                <span className="text-lg font-bold tabular-nums text-neutral-900">
                  S/ {sales.amountToPay.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={sales.openPaymentMode}
                disabled={
                  !sales.selectedClient ||
                  sales.cart.length === 0 ||
                  sales.loadingAdvance
                }
                className="
                  mt-4 h-10 w-full rounded-xl
                  bg-neutral-900 text-xs font-semibold text-white
                  transition hover:bg-neutral-800
                  active:scale-[0.99]
                  disabled:cursor-not-allowed disabled:opacity-40
                "
              >
                {sales.amountToPay === 0 && sales.advanceToUse > 0
                  ? "Registrar venta"
                  : "Continuar al pago"}
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* MODALES */}
      <PaymentModal sales={sales} />
      <InvoiceSummaryModal sales={sales} />
    </div>
  );
}

