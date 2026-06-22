"use client";

import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <div className="d-flex vh-100 bg-light">
      {/* Barra Lateral (Sidebar) */}
      <div className="bg-dark text-white p-3 d-flex flex-column shadow" style={{ width: "260px" }}>
        <h5 className="border-bottom border-secondary pb-3 mb-4 fw-bold mt-2">
          Sindicato Panel
        </h5>
        
        <ul className="nav flex-column mb-auto">
          <li className="nav-item mb-2">
            <a href="/dashboard" className="nav-link text-white bg-primary rounded fw-semibold shadow-sm">
              📅 Calendario Reservas
            </a>
          </li>
          <li className="nav-item mb-2">
            <a href="#" className="nav-link text-white-50 hover-text-white">
              🏠 Estado Cabañas
            </a>
          </li>
        </ul>

        <hr className="border-secondary" />
        
        {/* Botón de Cerrar Sesión */}
        <button 
          onClick={handleLogout}
          className="btn btn-outline-light btn-sm w-100 fw-semibold"
        >
          Cerrar Sesión
        </button>
      </div>

      {/* Contenido Principal (Aquí cambiarán las páginas) */}
      <div className="flex-grow-1 overflow-auto p-4">
        {children}
      </div>
    </div>
  );
}