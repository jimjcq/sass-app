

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
    <div className="min-h-screen bg-neutral-50 p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900">
          Nueva venta
        </h1>

        <p className="mt-1 text-sm text-neutral-500">
          Registra servicios y procesa los pagos de tus clientas.
        </p>
      </header>

      <div className="grid grid-cols-[1fr_380px] gap-6">
        <section className="space-y-5">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2">
              <UserRound size={20} />
              <h2 className="font-semibold">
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

          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="mb-4 font-semibold">
              Servicios disponibles
            </h2>
<ServiceCatalog
  frequentServices={sales.services}
  searchResults={sales.searchResults}
  catalogServices={sales.catalogServices}
  loadingFrequent={sales.loading}
  loadingSearch={sales.loadingSearch}
  loadingCatalog={sales.loadingCatalog}
  loadingMoreCatalog={sales.loadingMoreCatalog}
  hasMoreCatalog={sales.hasMoreCatalog}
  search={sales.serviceSearch}
  onSearch={sales.setServiceSearch}
  onAdd={handleAddService}
  onLoadMoreCatalog={sales.loadMoreCatalog}
/>
          </div>

          {sales.error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {sales.error}
            </p>
          )}
        </section>

        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="mb-5 flex items-center gap-3">
            <ShoppingCart size={21} />

            <h2 className="font-semibold">
              Resumen de venta
            </h2>

            <span className="ml-auto rounded-full bg-neutral-100 px-2 py-1 text-xs">
              {sales.itemCount}
            </span>
          </div>

          {sales.cart.length === 0 ? (
            <div className="flex min-h-40 flex-col items-center justify-center text-center text-sm text-neutral-400">
              <ShoppingCart size={28} />

              <p className="mt-3">
                Agrega servicios para comenzar.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sales.cart.map((item) => (
                <div
                  key={item.service.id}
                  className="border-b border-neutral-100 pb-4"
                >
                  <div className="flex justify-between gap-2">
                    <p className="text-sm font-medium">
                      {item.service.name}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        sales.removeService(item.service.id)
                      }
                      className="text-neutral-400 hover:text-red-500"
                      aria-label="Eliminar servicio"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          sales.changeQuantity(
                            item.service.id,
                            item.quantity - 1
                          )
                        }
                        className="rounded-lg border p-1.5"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="text-sm">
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
                        className="rounded-lg border p-1.5"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="flex flex-col items-end gap-1">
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

                      <span className="text-xs text-neutral-400">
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
            <div className="mt-5 rounded-xl border border-neutral-200 p-4">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-neutral-600" />

                <span className="text-sm font-semibold text-neutral-800">
                  Saldo de adelantos
                </span>
              </div>

              {sales.loadingAdvance ? (
                <p className="mt-3 text-sm text-neutral-400">
                  Consultando saldo disponible...
                </p>
              ) : (
                <>
                  <p className="mt-2 text-lg font-bold text-neutral-900">
                    S/ {sales.advanceBalance.toFixed(2)}
                  </p>

                  {sales.advanceBalance > 0 && sales.total > 0 && (
                    <label className="mt-3 flex cursor-pointer items-start gap-3 border-t border-neutral-100 pt-3">
                      <input
                        type="checkbox"
                        checked={sales.useAdvance}
                        onChange={sales.toggleAdvance}
                        className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-neutral-900"
                      />

                      <span className="text-sm text-neutral-700">
                        Utilizar adelanto para esta venta
                      </span>
                    </label>
                  )}

                  {sales.useAdvance && sales.advanceToUse > 0 && (
                    <div className="mt-3 rounded-lg bg-neutral-50 p-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-500">
                          Adelanto aplicado
                        </span>

                        <span className="font-semibold text-green-700">
                          - S/ {sales.advanceToUse.toFixed(2)}
                        </span>
                      </div>

                      <div className="mt-2 flex justify-between text-xs text-neutral-500">
                        <span>Saldo restante</span>

                        <span>
                          S/{" "}
                          {(sales.advanceBalance - sales.advanceToUse).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TOTALES */}
          <div className="mt-5 border-t border-neutral-100 pt-4">
            <div className="flex justify-between">
              <span className="text-sm text-neutral-500">
                Subtotal
              </span>

              <span className="text-sm font-medium">
                S/ {sales.total.toFixed(2)}
              </span>
            </div>

            {sales.advanceToUse > 0 && (
              <div className="mt-2 flex justify-between">
                <span className="text-sm text-neutral-500">
                  Adelanto aplicado
                </span>

                <span className="text-sm font-medium text-green-700">
                  - S/ {sales.advanceToUse.toFixed(2)}
                </span>
              </div>
            )}

            <div className="mt-3 flex justify-between border-t border-neutral-100 pt-3">
              <span className="font-semibold text-neutral-700">
                Pendiente de pago
              </span>

              <span className="text-xl font-bold text-neutral-900">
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
              className="mt-5 h-12 w-full rounded-xl bg-neutral-900 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {sales.amountToPay === 0 && sales.advanceToUse > 0
                ? "Registrar venta"
                : "Continuar al pago"}
            </button>
          </div>
        </aside>
      </div>

      <PaymentModal sales={sales} />
      <InvoiceSummaryModal sales={sales} />
    </div>
  );
}

