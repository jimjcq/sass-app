

import { useEffect, useMemo, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { getClientAdvances } from "../../../services/advances.service";
import {
  getClients,
  getClientById,
  type Client,
} from "../../../services/clients.service";

import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  cancelInvoice,
  type InvoiceListItem,
  type InvoiceDetail,
} from "../../../services/invoices.service";

import {
  getFrequentServices,
  searchServices,
  getServiceCatalog,
  getServices,
  type Service,
} from "../../../services/services.service";

import {
  getPaymentMethods,
  type PaymentMethod,
} from "../../../services/payment-methods.service";

export type PaymentMode = "SIMPLE" | "MULTIPLE";

export interface CartItem {
  service: Service;
  quantity: number;
  price: number;
  minPrice: number;
  maxPrice: number;
}

export interface PaymentAllocation {
  paymentMethodId: number | null;
  baseAmount: number;
}

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculateCommission(
  method: PaymentMethod | undefined,
  baseAmount: number,
): number {
  if (!method || baseAmount <= 0) return 0;

  const value = Number(method.commissionValue);

  switch (method.commissionType) {
    case "PERCENTAGE":
      return roundMoney((baseAmount * value) / 100);

    case "FIXED":
      return roundMoney(value);

    default:
      return 0;
  }
}

export function useSales() {
  // NAVEGACIÓN
  const location = useLocation();
  const navigate = useNavigate();
  const appointmentLoadRef = useRef(false);

  // CLIENTAS
  const [clientSearch, setClientSearch] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] =
    useState<Client | null>(null);
  const [loadingClients, setLoadingClients] = useState(false);

  // SERVICIOS
  const [services, setServices] = useState<Service[]>([]);
  const [catalogServices, setCatalogServices] = useState<Service[]>([]);
  const [searchResults, setSearchResults] = useState<Service[]>([]);

  const [serviceSearch, setServiceSearch] = useState("");

  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingMoreCatalog, setLoadingMoreCatalog] = useState(false);

  const [hasMoreCatalog, setHasMoreCatalog] = useState(false);
  const [catalogSkip, setCatalogSkip] = useState(0);

  const serviceRequestRef = useRef(0);
  const catalogRequestRef = useRef(0);
  const loadingMoreCatalogRef = useRef(false);

  // CARRITO
  const [cart, setCart] = useState<CartItem[]>([]);

  // MÉTODOS DE PAGO
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loadingPaymentMethods, setLoadingPaymentMethods] = useState(true);

  // FLUJO DE PAGO
  const [showPaymentMode, setShowPaymentMode] = useState(false);
  const [paymentMode, setPaymentMode] =
    useState<PaymentMode | null>(null);

  // PAGO SIMPLE
  const [simplePaymentMethodId, setSimplePaymentMethodId] =
    useState<number | null>(null);

  // PAGO MÚLTIPLE
  const [paymentAllocations, setPaymentAllocations] =
    useState<PaymentAllocation[]>([]);

  // ERRORES
  const [error, setError] = useState("");

  // REGISTRO DE VENTA
  const [isSubmitting, setIsSubmitting] = useState(false);

  // BOLETAS
  const [invoices, setInvoices] = useState<InvoiceListItem[]>([]);
  const [loadingInvoices, setLoadingInvoices] = useState(true);
  const [hasMoreInvoices, setHasMoreInvoices] = useState(true);
  const [invoiceCursor, setInvoiceCursor] = useState<number | null>(null);

  // ADELANTOS
  const [advanceBalance, setAdvanceBalance] = useState(0);
  const [loadingAdvance, setLoadingAdvance] = useState(false);
  const [useAdvance, setUseAdvance] = useState(false);
  const advanceRequestRef = useRef(0);

  const loadingInvoicesRef = useRef(false);

  // RESUMEN DE BOLETA
  const [selectedInvoice, setSelectedInvoice] =
    useState<InvoiceDetail | null>(null);
  const [loadingInvoiceDetail, setLoadingInvoiceDetail] = useState(false);

  // CARGAR BOLETAS
  async function loadInvoices(reset = false) {
    if (loadingInvoicesRef.current) return;
    if (!reset && !hasMoreInvoices) return;

    loadingInvoicesRef.current = true;
    setLoadingInvoices(true);

    try {
      const cursor = reset ? undefined : invoiceCursor ?? undefined;
      const result = await getInvoices(cursor);

      setInvoices((current) =>
        reset ? result.items : [...current, ...result.items],
      );

      setInvoiceCursor(result.nextCursor);
      setHasMoreInvoices(result.hasMore);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las boletas.",
      );
    } finally {
      loadingInvoicesRef.current = false;
      setLoadingInvoices(false);
    }
  }

  // CARGA INICIAL
  useEffect(() => {
    let active = true;

    loadingInvoicesRef.current = true;

    getInvoices()
      .then((result) => {
        if (!active) return;

        setInvoices(result.items);
        setInvoiceCursor(result.nextCursor);
        setHasMoreInvoices(result.hasMore);
      })
      .catch((err) => {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las boletas.",
        );
      })
      .finally(() => {
        loadingInvoicesRef.current = false;

        if (active) {
          setLoadingInvoices(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // CARGAR SIGUIENTES 20
  function loadMoreInvoices() {
    if (!loadingInvoicesRef.current && hasMoreInvoices) {
      loadInvoices();
    }
  }

  // ACTUALIZAR LISTADO
  function refreshInvoices() {
    if (loadingInvoicesRef.current) return;

    setInvoiceCursor(null);
    setHasMoreInvoices(true);
    loadInvoices(true);
  }

  // ABRIR RESUMEN
  async function openInvoiceDetail(invoiceId: number) {
    try {
      setLoadingInvoiceDetail(true);
      setSelectedInvoice(null);

      const invoice = await getInvoiceById(invoiceId);

      setSelectedInvoice(invoice);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el resumen de la boleta.",
      );
    } finally {
      setLoadingInvoiceDetail(false);
    }
  }

  function closeInvoiceDetail() {
    setSelectedInvoice(null);
  }
async function cancelSelectedInvoice(reason: string) {
  if (!selectedInvoice || !selectedInvoice.isActive) {
    throw new Error("La boleta no está disponible para anulación.");
  }

  const invoiceId = selectedInvoice.id;

  await cancelInvoice(invoiceId, reason);

  // Consultar nuevamente el detalle actualizado.
  const updatedInvoice = await getInvoiceById(invoiceId);

  setSelectedInvoice(updatedInvoice);

  // Actualizar la boleta dentro del historial.
  setInvoices((current) =>
    current.map((invoice) =>
      invoice.id === invoiceId
        ? {
            ...invoice,
            ...updatedInvoice,
          }
        : invoice,
    ),
  );

  return updatedInvoice;
}
  // CARGAR SERVICIOS FRECUENTES
  useEffect(() => {
    let active = true;

    async function loadFrequent() {
      try {
        setLoadingServices(true);

        const data = await getFrequentServices();

        if (active) {
          setServices(data);
        }
      } catch (err) {
        if (active) {
          setServices([]);
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los servicios frecuentes.",
          );
        }
      } finally {
        if (active) setLoadingServices(false);
      }
    }

    loadFrequent();

    return () => {
      active = false;
    };
  }, []);

  // CARGAR CATÁLOGO INICIAL
  useEffect(() => {
    let active = true;
    const requestId = ++catalogRequestRef.current;

    async function loadCatalog() {
      try {
        setLoadingCatalog(true);

        const result = await getServiceCatalog(0, 20);

        if (!active || catalogRequestRef.current !== requestId) return;

        setCatalogServices(result.items);
        setHasMoreCatalog(result.hasMore);
        setCatalogSkip(result.nextSkip ?? 0);
      } catch (err) {
        if (active && catalogRequestRef.current === requestId) {
          setCatalogServices([]);
          setHasMoreCatalog(false);
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo cargar el catálogo.",
          );
        }
      } finally {
        if (active && catalogRequestRef.current === requestId) {
          setLoadingCatalog(false);
        }
      }
    }

    loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  // BUSCAR EN TODO EL CATÁLOGO
  useEffect(() => {
    const requestId = ++serviceRequestRef.current;
    let active = true;

    const search = serviceSearch.trim();

    if (!search) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingServices(true);

        const data = await searchServices(search);

        if (active && serviceRequestRef.current === requestId) {
          setSearchResults(data);
        }
      } catch (err) {
        if (active && serviceRequestRef.current === requestId) {
          setSearchResults([]);
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron buscar los servicios.",
          );
        }
      } finally {
        if (active && serviceRequestRef.current === requestId) {
          setLoadingServices(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [serviceSearch]);

  // CARGAR SIGUIENTES 20 SERVICIOS
  async function loadMoreCatalog() {
    if (loadingMoreCatalogRef.current || !hasMoreCatalog) return;

    loadingMoreCatalogRef.current = true;
    setLoadingMoreCatalog(true);

    try {
      const result = await getServiceCatalog(catalogSkip, 20);

      setCatalogServices((current) => {
        const existingIds = new Set(current.map((service) => service.id));

        return [
          ...current,
          ...result.items.filter((service) => !existingIds.has(service.id)),
        ];
      });

      setHasMoreCatalog(result.hasMore);
      setCatalogSkip(result.nextSkip ?? catalogSkip);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar más servicios.",
      );
    } finally {
      loadingMoreCatalogRef.current = false;
      setLoadingMoreCatalog(false);
    }
  }

  // CARGAR MÉTODOS DE PAGO
  useEffect(() => {
    let active = true;

    async function loadPaymentMethods() {
      try {
        setLoadingPaymentMethods(true);

        const data = await getPaymentMethods();

        if (active) {
          setPaymentMethods(data.filter((method) => method.isActive));
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los métodos de pago.",
          );
        }
      } finally {
        if (active) setLoadingPaymentMethods(false);
      }
    }

    loadPaymentMethods();

    return () => {
      active = false;
    };
  }, []);

  // BUSCAR CLIENTAS CON DEBOUNCE
  useEffect(() => {
    let active = true;
    const search = clientSearch.trim();

    if (!search) {
      setClients([]);
      setLoadingClients(false);
      return;
    }

    setClients([]);
    setLoadingClients(true);

    const timer = setTimeout(async () => {
      try {
        setError("");

        const result = await getClients({
          search,
          limit: 10,
        });

        if (active) {
          setClients(result.clients);
        }
      } catch (err) {
        if (active) {
          setClients([]);
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron buscar las clientas.",
          );
        }
      } finally {
        if (active) {
          setLoadingClients(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [clientSearch]);

  // AGREGAR SERVICIO
  function addService(service: Service) {
    setCart((current) => {
      const existing = current.find(
        (item) => item.service.id === service.id,
      );

      if (existing) {
        return current.map((item) =>
          item.service.id === service.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      const minPrice = Number(service.price);
      const maxPrice =
        service.priceMax != null
          ? Number(service.priceMax)
          : minPrice;

      return [
        ...current,
        {
          service,
          quantity: 1,
          price: minPrice,
          minPrice,
          maxPrice,
        },
      ];
    });
  }

  // ACTUALIZAR PRECIO
  function updateServicePrice(serviceId: number, price: number) {
    setCart((current) =>
      current.map((item) => {
        if (item.service.id !== serviceId) return item;

        const validPrice = Math.min(
          item.maxPrice,
          Math.max(item.minPrice, price),
        );

        return {
          ...item,
          price: Number(validPrice.toFixed(2)),
        };
      }),
    );
  }

  // ELIMINAR SERVICIO
  function removeService(serviceId: number) {
    setCart((current) =>
      current.filter((item) => item.service.id !== serviceId),
    );
  }

  // CAMBIAR CANTIDAD
  function changeQuantity(serviceId: number, quantity: number) {
    if (quantity <= 0) {
      removeService(serviceId);
      return;
    }

    setCart((current) =>
      current.map((item) =>
        item.service.id === serviceId
          ? { ...item, quantity }
          : item,
      ),
    );
  }

  // SELECCIONAR CLIENTA
  function selectClient(client: Client) {
    const requestId = ++advanceRequestRef.current;

    setSelectedClient(client);
    setClientSearch("");
    setClients([]);

    setAdvanceBalance(0);
    setUseAdvance(false);
    setLoadingAdvance(true);
    setPaymentMode(null);
    setShowPaymentMode(false);
    setSimplePaymentMethodId(null);
    setPaymentAllocations([]);

    void getClientAdvances(client.id)
      .then((account) => {
        if (advanceRequestRef.current !== requestId) return;
        setAdvanceBalance(Number(account.balance) || 0);
      })
      .catch((err) => {
        if (advanceRequestRef.current !== requestId) return;

        setError(
          err instanceof Error
            ? err.message
            : "No se pudo consultar el adelanto.",
        );
      })
      .finally(() => {
        if (advanceRequestRef.current === requestId) {
          setLoadingAdvance(false);
        }
      });
  }

  function clearSelectedClient() {
    advanceRequestRef.current++;

    setSelectedClient(null);
    setClientSearch("");
    setClients([]);

    setAdvanceBalance(0);
    setUseAdvance(false);
    setLoadingAdvance(false);
  }

  // =============================================
  // PRECARGAR VENTA DESDE UNA CITA DE AGENDA
  // =============================================
  useEffect(() => {
const state = location.state as {
  clientId?: string;
  serviceIds?: number[];
} | null;

if (
  !state?.clientId ||
  !Array.isArray(state.serviceIds) ||
  !state.serviceIds.every(
    (id) => typeof id === "number" && Number.isInteger(id)
  )
) {
  return;
}

// Guardar valores ya validados
const validClientId: string = state.clientId;
const validServiceIds: number[] = state.serviceIds;

appointmentLoadRef.current = true;

async function loadAppointmentSale() {
  try {
    setError("");

    const [client, allServices] = await Promise.all([
      getClientById(validClientId),
      getServices(),
    ]);

    const selectedServices = validServiceIds.map((serviceId) => {
      const service = allServices.find(
        (item) => item.id === serviceId
      );

      if (!service) {
        throw new Error(
          `No se encontró el servicio con ID ${serviceId}.`
        );
      }

      return service;
    });

    selectClient(client);

    selectedServices.forEach((service) => {
      addService(service);
    });
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "No se pudo preparar la venta desde la cita."
    );
  } finally {
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }
}

void loadAppointmentSale();
  }, [location.state, location.pathname, navigate]);

  // TOTALES DE LA VENTA
  const total = useMemo(
    () =>
      roundMoney(
        cart.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        ),
      ),
    [cart],
  );

  // CÁLCULO DEL ADELANTO
  const advanceToUse = useAdvance
    ? roundMoney(Math.min(advanceBalance, total))
    : 0;

  const amountToPay = roundMoney(
    Math.max(0, total - advanceToUse),
  );

  function toggleAdvance() {
    setUseAdvance((current) => !current);

    // Reiniciar la distribución anterior si se modifica el adelanto.
    setPaymentMode(null);
    setShowPaymentMode(false);
    setSimplePaymentMethodId(null);
    setPaymentAllocations([]);
  }

  const itemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  // ABRIR MODAL DE MODALIDAD DE PAGO
  function openPaymentMode() {
    if (!selectedClient || cart.length === 0) return;

    setError("");
    setPaymentMode(null);
    setSimplePaymentMethodId(null);
    setPaymentAllocations([]);
    setShowPaymentMode(true);
  }

  function closePaymentMode() {
    setShowPaymentMode(false);
    setPaymentMode(null);
  }

  function backToPaymentModes() {
    setPaymentMode(null);
    setShowPaymentMode(true);
  }

  // SELECCIONAR MODALIDAD
  function selectPaymentMode(mode: PaymentMode) {
    setPaymentMode(mode);
    setShowPaymentMode(false);
    setSimplePaymentMethodId(null);

    setPaymentAllocations(
      mode === "MULTIPLE"
        ? [{ paymentMethodId: null, baseAmount: amountToPay }]
        : [],
    );
  }

  // PAGO SIMPLE
  const simplePaymentMethod = useMemo(
    () =>
      paymentMethods.find(
        (method) => method.id === simplePaymentMethodId,
      ),
    [paymentMethods, simplePaymentMethodId],
  );

  const simpleCommission = useMemo(
    () => calculateCommission(simplePaymentMethod, amountToPay),
    [simplePaymentMethod, amountToPay],
  );

  const simpleTotal = roundMoney(amountToPay + simpleCommission);

  function selectSimplePaymentMethod(id: number | null) {
    setSimplePaymentMethodId(id);
  }

  // PAGO MÚLTIPLE
  function addPaymentAllocation() {
    setPaymentAllocations((current) => {
      const allocated = current.reduce(
        (sum, item) => sum + item.baseAmount,
        0,
      );

      const remaining = Math.max(0, amountToPay - allocated);

      return [
        ...current,
        {
          paymentMethodId: null,
          baseAmount: Number(remaining.toFixed(2)),
        },
      ];
    });
  }

  function removePaymentAllocation(index: number) {
    setPaymentAllocations((current) =>
      current.filter((_, i) => i !== index),
    );
  }

  function updatePaymentAllocation(
    index: number,
    changes: Partial<PaymentAllocation>,
  ) {
    setPaymentAllocations((current) =>
      current.map((allocation, i) =>
        i === index
          ? { ...allocation, ...changes }
          : allocation,
      ),
    );
  }

  const allocatedTotal = useMemo(
    () =>
      roundMoney(
        paymentAllocations.reduce(
          (sum, allocation) => sum + Number(allocation.baseAmount || 0),
          0,
        ),
      ),
    [paymentAllocations],
  );

  const remainingAmount = roundMoney(amountToPay - allocatedTotal);

  const multipleCommission = useMemo(
    () =>
      roundMoney(
        paymentAllocations.reduce((sum, allocation) => {
          const method = paymentMethods.find(
            (item) => item.id === allocation.paymentMethodId,
          );

          return (
            sum +
            calculateCommission(
              method,
              Number(allocation.baseAmount || 0),
            )
          );
        }, 0),
      ),
    [paymentAllocations, paymentMethods],
  );

  const multipleTotal = roundMoney(amountToPay + multipleCommission);

  const isMultiplePaymentValid =
    paymentAllocations.length >= 2 &&
    Math.abs(remainingAmount) < 0.01 &&
    paymentAllocations.every(
      (allocation) =>
        allocation.paymentMethodId !== null &&
        Number(allocation.baseAmount) > 0,
    ) &&
    new Set(
      paymentAllocations.map((allocation) => allocation.paymentMethodId),
    ).size === paymentAllocations.length;

  // LIMPIAR VENTA
  function clearSale() {
    advanceRequestRef.current++;

    setSelectedClient(null);
    setClientSearch("");
    setClients([]);
    setCart([]);
    setShowPaymentMode(false);
    setPaymentMode(null);
    setSimplePaymentMethodId(null);
    setPaymentAllocations([]);
    setAdvanceBalance(0);
    setLoadingAdvance(false);
    setUseAdvance(false);
    setError("");
  }

  // REGISTRAR VENTA
  async function submitSale() {
    if (isSubmitting) return;

    if (!selectedClient) {
      setError("Selecciona una clienta.");
      return;
    }

    if (cart.length === 0 || total <= 0) {
      setError("Agrega al menos un servicio.");
      return;
    }

    if (amountToPay > 0 && !paymentMode) {
      setError("Selecciona una modalidad de pago.");
      return;
    }

    let payments: {
      paymentMethodId: number;
      baseAmount: number;
    }[] = [];

    if (amountToPay > 0 && paymentMode === "SIMPLE") {
      if (!simplePaymentMethodId) {
        setError("Selecciona un método de pago.");
        return;
      }

      payments = [
        {
          paymentMethodId: simplePaymentMethodId,
          baseAmount: amountToPay,
        },
      ];
    } else if (amountToPay > 0 && paymentMode === "MULTIPLE") {
      if (!isMultiplePaymentValid) {
        setError("Verifica los métodos y montos de los pagos.");
        return;
      }

      payments = paymentAllocations.map((allocation) => ({
        paymentMethodId: allocation.paymentMethodId!,
        baseAmount: roundMoney(Number(allocation.baseAmount)),
      }));
    }

    try {
      setIsSubmitting(true);
      setError("");

      const created = await createInvoice({
        clientId: selectedClient.id,
        details: cart.map((item) => ({
          serviceId: item.service.id,
          quantity: item.quantity,
          price: item.price,
        })),
        payments,
        advanceAmount: advanceToUse,
      });

      // Agregar la nueva boleta al inicio del historial.
      setInvoices((current) => [
        created,
        ...current.filter((invoice) => invoice.id !== created.id),
      ]);

      // Limpiar el formulario.
      clearSale();

      // Abrir directamente el resumen de la boleta creada.
      setSelectedInvoice(created);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar la venta.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    // CLIENTAS
    clientSearch,
    setClientSearch,
    clients,
    selectedClient,
    selectClient,
    clearSelectedClient,
    loadingClients,

    // SERVICIOS
    services,
    catalogServices,
    searchResults,
    serviceSearch,
    setServiceSearch,
    loadingServices,
    loadingCatalog,
    loadingMoreCatalog,
    hasMoreCatalog,
    loadMoreCatalog,

    // CARRITO
    cart,
    addService,
    removeService,
    changeQuantity,
    updateServicePrice,

    // TOTALES
    total,
    itemCount,

    // ADELANTOS
    advanceBalance,
    loadingAdvance,
    useAdvance,
    setUseAdvance,
    toggleAdvance,
    advanceToUse,
    amountToPay,

    // MÉTODOS DE PAGO
    paymentMethods,
    loadingPaymentMethods,

    // MODALIDAD
    showPaymentMode,
    paymentMode,
    openPaymentMode,
    closePaymentMode,
    selectPaymentMode,
    backToPaymentModes,

    // PAGO SIMPLE
    simplePaymentMethodId,
    simplePaymentMethod,
    selectSimplePaymentMethod,
    simpleCommission,
    simpleTotal,

    // PAGO MÚLTIPLE
    paymentAllocations,
    addPaymentAllocation,
    removePaymentAllocation,
    updatePaymentAllocation,
    allocatedTotal,
    remainingAmount,
    multipleCommission,
    multipleTotal,
    isMultiplePaymentValid,

    // ESTADO GENERAL
    error,
    clearSale,

    // REGISTRAR VENTA
    submitSale,
    isSubmitting,

    // BOLETAS
    invoices,
    loadingInvoices,
    hasMoreInvoices,
    loadInvoices,
    loadMoreInvoices,
    refreshInvoices,

    // RESUMEN
    selectedInvoice,
    loadingInvoiceDetail,
    openInvoiceDetail,
    closeInvoiceDetail,
    cancelSelectedInvoice,
  };
}

