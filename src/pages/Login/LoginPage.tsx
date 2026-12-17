

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useAuth } from "../../providers/useAuth";

export default function LoginPage() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");
      await login({ email, password });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo iniciar sesión."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-white px-6 py-10">
      <div className="w-full max-w-sm">

        {/* ENCABEZADO */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-950">
            Bienvenido
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Inicia sesión para continuar.
          </p>
        </div>

        {/* FORMULARIO */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* CORREO */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-neutral-700"
            >
              Correo electrónico
            </label>

            <div className="flex h-14 items-center gap-3 rounded-xl border border-neutral-200 px-4 transition-colors focus-within:border-neutral-500">
              <Mail size={19} className="shrink-0 text-neutral-400" />

              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@empresa.com"
                className="h-full w-full bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          {/* CONTRASEÑA */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-neutral-700"
            >
              Contraseña
            </label>

            <div className="flex h-14 items-center gap-3 rounded-xl border border-neutral-200 px-4 transition-colors focus-within:border-neutral-500">
              <Lock size={19} className="shrink-0 text-neutral-400" />

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                className="h-full w-full min-w-0 bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-700"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600">
              {error}
            </p>
          )}

          {/* BOTÓN */}
          <button
            type="submit"
            disabled={loading}
            className="flex h-14 w-full items-center justify-center rounded-xl bg-neutral-950 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Ingresando..." : "Iniciar sesión"}
          </button>
        </form>

        {/* PIE */}
        <p className="mt-8 text-center text-xs text-neutral-400">
          Acceso exclusivo para empresas registradas.
        </p>
      </div>
    </main>
  );
}

