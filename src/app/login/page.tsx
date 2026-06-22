"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Credenciales incorrectas o usuario no autorizado.");
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="d-flex align-items-center justify-content-center vh-100">
      <div className="card shadow p-4" style={{ width: "100%", maxWidth: "400px" }}>
        
        <div className="text-center mb-4">
          <h2 className="fw-bold fs-4 mb-1">Sindicato - Control Cabañas</h2>
          <p className="text-muted small">Panel de Administración de Reservas</p>
        </div>

        <form onSubmit={handleLogin}>
          {error && (
            <div className="alert alert-danger p-2 text-center small mb-3" role="alert">
              {error}
            </div>
          )}

          <div className="mb-3">
            <label htmlFor="email-address" className="form-label small fw-semibold">
              Correo Electrónico
            </label>
            <input
              id="email-address"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
              placeholder="admin@sindicato.cl"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label small fw-semibold">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-control"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-100 fw-semibold"
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Iniciando...
              </>
            ) : (
              "Ingresar al Panel"
            )}
          </button>
        </form>

      </div>
    </div>
  );
}