

import { useEffect, useMemo, useState } from "react";
import type { Client } from "../../../services/clients.service";
import { getServices, type Service } from "../../../services/services.service";
import { createAppointment } from "../../../services/appointments.service";
import {
  getPaymentMethods,
  type PaymentMethod,
} from "../../../services/payment-methods.service.ts";
import { createClientAdvanceDeposit } from "../../../services/advances.service";

interface Params {
  date: Date;
  initialTime: string;
  client: Client | null;
  onCreated: () => void;
  advanceAmount?: string;
  paymentMethodId?: string;
}

export function useAppointmentForm({
  date,
  initialTime,
  client,
  onCreated,
  advanceAmount = "",
  paymentMethodId = "",
}: Params) {
  const [services, setServices] = useState<Service[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);

  const [appointmentDate, setAppointmentDate] = useState(() => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });

  const [appointmentTime, setAppointmentTime] = useState(initialTime);

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appointmentCreated, setAppointmentCreated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setLoadingData(true);

        const [servicesResult, paymentMethodsResult] = await Promise.all([
          getServices(),
          getPaymentMethods(),
        ]);

        if (!cancelled) {
          setServices(
            servicesResult.filter((service) => service.isActive)
          );

          setPaymentMethods(
            paymentMethodsResult.filter((method) => method.isActive)
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los datos del formulario."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingData(false);
        }
      }
    }

    void loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedServices = useMemo(
    () => services.filter((service) => selectedServiceIds.includes(service.id)),
    [services, selectedServiceIds]
  );

  const totalPrice = useMemo(
    () =>
      selectedServices.reduce(
        (total, service) => ({
          min: total.min + Number(service.price),
          max: total.max + Number(service.priceMax ?? service.price),
        }),
        { min: 0, max: 0 }
      ),
    [selectedServices]
  );

  function toggleService(serviceId: number) {
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId]
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (appointmentCreated) {
      setError(
        "La cita ya fue creada. No vuelvas a enviarla; cierra este formulario."
      );
      return;
    }

    if (!client) {
      setError("Selecciona una clienta.");
      return;
    }

    if (!selectedServiceIds.length) {
      setError("Selecciona al menos un servicio.");
      return;
    }

    if (!appointmentDate || !appointmentTime) {
      setError("Selecciona la fecha y hora de la cita.");
      return;
    }

    const parsedAdvance =
      advanceAmount.trim() === "" ? 0 : Number(advanceAmount);

    if (!Number.isFinite(parsedAdvance) || parsedAdvance < 0) {
      setError("El adelanto debe ser un monto válido.");
      return;
    }

    const parsedPaymentMethodId = Number(paymentMethodId);

    if (parsedAdvance > 0) {
      if (!paymentMethodId || !Number.isInteger(parsedPaymentMethodId)) {
        setError("Selecciona el medio de pago del adelanto.");
        return;
      }

      const selectedPaymentMethod = paymentMethods.find(
        (method) =>
          method.id === parsedPaymentMethodId && method.isActive
      );

      if (!selectedPaymentMethod) {
        setError("El método de pago seleccionado no está disponible.");
        return;
      }
    }

    const [year, month, day] = appointmentDate.split("-").map(Number);
    const [hours, minutes] = appointmentTime.split(":").map(Number);

    const scheduledDate = new Date(
      year,
      month - 1,
      day,
      hours,
      minutes,
      0,
      0
    );

    if (
      Number.isNaN(scheduledDate.getTime()) ||
      scheduledDate.getFullYear() !== year ||
      scheduledDate.getMonth() !== month - 1 ||
      scheduledDate.getDate() !== day
    ) {
      setError("La fecha seleccionada no es válida.");
      return;
    }

    try {
      setSaving(true);

      // 1. Crear la cita
      await createAppointment({
        clientId: client.id,
        scheduledAt: scheduledDate.toISOString(),
        serviceIds: selectedServiceIds,
      });

      setAppointmentCreated(true);

      // 2. Registrar el adelanto, si corresponde
      if (parsedAdvance > 0) {
        try {
          await createClientAdvanceDeposit(client.id, {
            paymentMethodId: parsedPaymentMethodId,
            amount: parsedAdvance,
            description: "Adelanto por reserva de cita",
          });
        } catch (err) {
          setError(
            `La cita se creó correctamente, pero no se pudo registrar el adelanto: ${
              err instanceof Error
                ? err.message
                : "Error desconocido"
            }. No vuelvas a registrar la cita.`
          );
          return;
        }
      }

      onCreated();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo registrar la cita."
      );
    } finally {
      setSaving(false);
    }
  }

  return {
    services,
    paymentMethods,
    selectedServiceIds,
    selectedServices,
    totalPrice,
    appointmentDate,
    appointmentTime,
    loadingData,
    saving,
    error,
    appointmentCreated,
    setAppointmentDate,
    setAppointmentTime,
    toggleService,
    handleSubmit,
  };
}

