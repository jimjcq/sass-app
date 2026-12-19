import { useEffect, useMemo, useState } from "react";
import type { Client } from "../../../services/clients.service";
import { getServices, type Service } from "../../../services/services.service";
import { createAppointment } from "../../../services/appointments.service";

interface Params {
  date: Date;
  initialTime: string;
  client: Client | null;
  onCreated: () => void;
}

export function useAppointmentForm({
  date,
  initialTime,
  client,
  onCreated,
}: Params) {
  const [services, setServices] = useState<Service[]>([]);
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

  useEffect(() => {
    let cancelled = false;

    async function loadServices() {
      try {
        setLoadingData(true);
        const result = await getServices();

        if (!cancelled) {
          setServices(result.filter((service) => service.isActive));
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudieron cargar los servicios."
          );
        }
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }

    void loadServices();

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

      await createAppointment({
        clientId: client.id,
        scheduledAt: scheduledDate.toISOString(),
        serviceIds: selectedServiceIds,
      });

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
    selectedServiceIds,
    selectedServices,
    totalPrice,
    appointmentDate,
    appointmentTime,
    loadingData,
    saving,
    error,
    setAppointmentDate,
    setAppointmentTime,
    toggleService,
    handleSubmit,
  };
}
