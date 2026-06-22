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
    <div className="d-flex flex-column flex-md-row vh-100 bg-light">
      <style>{`
        .sidebar-responsive { width: 100%; }
        @media (min-width: 768px) { 
          .sidebar-responsive { width: 260px; min-height: 100vh; } 
        }
      `}</style>

      {/* Menú adaptable: Superior en Móvil / Lateral en PC */}
      <div className="sidebar-responsive bg-dark text-white p-3 d-flex flex-md-column justify-content-between shadow-sm">
        <div className="d-flex justify-content-between align-items-center mb-md-4 border-bottom border-secondary pb-md-3">
          <h5 className="fw-bold m-0 mt-md-2">Sindicato Panel</h5>
          
          {/* Botón Salir visible solo en móvil */}
          <button onClick={handleLogout} className="btn btn-outline-light btn-sm fw-semibold d-md-none">
            Salir
          </button>
        </div>
        
        <ul className="nav flex-column mb-auto d-none d-md-flex">
          <li className="nav-item mb-2">
            <a href="/dashboard" className="nav-link text-white bg-primary rounded fw-semibold shadow-sm">
              📅 Calendario Reservas
            </a>
          </li>
        </ul>

        <div className="d-none d-md-block">
          <hr className="border-secondary" />
          <button onClick={handleLogout} className="btn btn-outline-light btn-sm w-100 fw-semibold">
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Contenido Principal */}
      <div className="flex-grow-1 overflow-auto p-3 p-md-4">
        {children}
      </div>
    </div>
  );
}