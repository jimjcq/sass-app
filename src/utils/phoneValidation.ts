

import { parsePhoneNumberFromString } from "libphonenumber-js";

export interface PhoneValidation {
  valid: boolean;
  message: string;
}

export function validatePhone(value: string): PhoneValidation {
  const phone = value.trim();

  // El teléfono es opcional.
  if (!phone) {
    return {
      valid: true,
      message: "",
    };
  }

  try {
    // Si comienza con +, reconoce el país por el prefijo.
    // Si no, interpreta el número como peruano.
    const parsed = parsePhoneNumberFromString(phone, "PE");

    if (!parsed || !parsed.isValid()) {
      return {
        valid: false,
        message: "Ingresa un número de teléfono válido.",
      };
    }

    return {
      valid: true,
      message: "Número válido.",
    };
  } catch {
    return {
      valid: false,
      message: "Ingresa un número de teléfono válido.",
    };
  }
}
