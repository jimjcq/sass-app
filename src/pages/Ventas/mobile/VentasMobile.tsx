

import {
  ShoppingCart,
  UserRound,
  Trash2,
  Minus,
  Plus,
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

export default function VentasMobile({ sales }: Props) {
  return (
    <div className="min-h-screen bg-neutral-50 px-3 pb-32 pt-5 sm:px-4">

      {/* ENCABEZADO */}
      <header className="mb-5">
        <h1 className="text-[22px] font-bold tracking-tight text-neutral-900">
          Nueva venta
        </h1>

        <p className="mt-1 text-[13px] text-neutral-500">
          Registra una venta rápidamente.
        </p>
      </header>

      {/* CLIENTA */}
      <section className="mb-3 rounded-2xl border border-neutral-200 bg-white p-3.5">
        <div className="mb-3 flex items-center gap-2">
          <UserRound size={17} className="text-neutral-800" />

          <h2 className="text-[15px] font-semibold text-neutral-900">
            Clienta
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
      </section>

      {/* SERVICIOS */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-3.5">
        <h2 className="mb-3 text-[15px] font-semibold text-neutral-900">
          Servicios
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
      </section>

      {/* ERROR */}
      {sales.error && (
        <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs text-red-600">
          {sales.error}
        </p>
      )}

      {/* BOTÓN FLOTANTE */}
      {sales.cart.length > 0 && (
        <div className="fixed bottom-24 left-3 right-3 z-30">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById("mobile-sale-summary")
                ?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                })
            }
            className="
              flex h-12 w-full items-center justify-between
              rounded-xl border border-neutral-200/80
              bg-white/90 px-4 text-neutral-900
              shadow-lg shadow-black/5 backdrop-blur-xl
              transition-all active:scale-[0.98]
            "
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <ShoppingCart size={16} />
              Ver venta ({sales.itemCount})
            </span>

            <span className="text-sm font-bold tabular-nums">
              S/ {sales.amountToPay.toFixed(2)}
            </span>
          </button>
        </div>
      )}

      {/* RESUMEN */}
      {sales.cart.length > 0 && (
        <section
          id="mobile-sale-summary"
          className="mt-4 scroll-mt-6 rounded-2xl border border-neutral-200 bg-white p-3.5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-neutral-900">
              Resumen de venta
            </h2>

            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] text-neutral-600">
              {sales.itemCount}
            </span>
          </div>

          <div className="space-y-4">
            {sales.cart.map((item) => {
              const discount = Math.max(
                0,
                (item.service.price != null
                  ? Number(item.service.price)
                  : item.price) - item.price
              );

              return (
                <div
                  key={item.service.id}
                  className="border-b border-neutral-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 text-[13px] font-medium text-neutral-900">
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
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* PRECIO EDITABLE */}
                  <div className="mt-2.5">
                    <label
                      htmlFor={`price-${item.service.id}`}
                      className="mb-1 block text-[11px] text-neutral-500"
                    >
                      Precio por servicio
                    </label>

                    <div className="flex items-center justify-between gap-3">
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

                      <div className="text-right">
                        <p className="text-[10px] text-neutral-400">
                          Subtotal
                        </p>

                        <p className="text-[13px] font-bold text-neutral-900">
                          S/ {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] text-neutral-400">
                        Permitido: S/ {item.minPrice.toFixed(2)} – S/{" "}
                        {item.maxPrice.toFixed(2)}
                      </span>

                      {discount > 0 && (
                        <span className="text-[10px] font-medium text-green-600">
                          Descuento: S/ {discount.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* CANTIDAD */}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500">
                      Cantidad
                    </span>

                    <div className="flex items-center gap-2.5">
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
                        <Minus size={13} />
                      </button>

                      <span className="min-w-4 text-center text-xs font-medium">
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
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ADELANTO DE LA CLIENTA */}
          {sales.selectedClient && (
            <div className="mt-4 rounded-xl border border-neutral-200 p-3">
              <div className="flex items-center gap-2">
                <Wallet size={15} className="text-neutral-500" />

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
                    <label className="mt-3 flex cursor-pointer items-start gap-2.5 border-t border-neutral-100 pt-3">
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

                      <div className="mt-2 flex justify-between text-[11px] text-neutral-500">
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
            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-500">
                Subtotal
              </span>

              <span className="text-xs font-medium text-neutral-900">
                S/ {sales.total.toFixed(2)}
              </span>
            </div>

            {sales.advanceToUse > 0 && (
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-neutral-500">
                  Adelanto aplicado
                </span>

                <span className="text-xs font-medium text-green-700">
                  - S/ {sales.advanceToUse.toFixed(2)}
                </span>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
              <span className="text-[13px] font-semibold text-neutral-700">
                Pendiente de pago
              </span>

              <span className="text-xl font-bold tabular-nums text-neutral-900">
                S/ {sales.amountToPay.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={sales.openPaymentMode}
              disabled={
                !sales.selectedClient ||
                sales.loadingAdvance
              }
              className="
                mt-4 h-11 w-full rounded-xl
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
        </section>
      )}

      {/* MODALES */}
      <PaymentModal sales={sales} />
      <InvoiceSummaryModal sales={sales} />
    </div>
  );
}

