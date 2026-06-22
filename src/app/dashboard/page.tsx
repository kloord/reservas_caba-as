"use client";

import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { supabase } from "../../lib/supabase";

export default function DashboardPage() {
  const [reservas, setReservas] = useState<any[]>([]);

  const [mostrarModal, setMostrarModal] = useState(false);
  const [modoModal, setModoModal] = useState<'crear' | 'ver' | 'editar'>('crear');
  const [idReservaSeleccionada, setIdReservaSeleccionada] = useState<string | null>(null);

  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [nombreSocio, setNombreSocio] = useState("");
  const [telefono, setTelefono] = useState("");
  const [comentario, setComentario] = useState("");
  const [tipoCabana, setTipoCabana] = useState("");
  
  const [errorForm, setErrorForm] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cargarReservas();
  }, []);

  const cargarReservas = async () => {
    const { data } = await supabase.from("reservas").select("*");
    if (data) {
      const eventos = data.map((res) => ({
        id: res.id.toString(),
        title: `${res.nombre_socio} (${res.tipo_cabana === 'express' ? 'Express' : 'Normal'})`,
        start: res.fecha_inicio,
        end: res.fecha_fin,
        color: res.tipo_cabana === 'express' ? '#0d6efd' : '#198754',
        extendedProps: {
          nombreSocio: res.nombre_socio,
          telefono: res.telefono || "",
          comentario: res.comentario || "",
          tipoCabana: res.tipo_cabana,
          fechaInicio: res.fecha_inicio,
          fechaFin: res.fecha_fin
        }
      }));
      setReservas(eventos);
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    // REGLA DE ORO MÓVIL: Si el ancho de pantalla es de celular, bloqueamos la acción.
    if (window.innerWidth < 768) {
      alert("Por seguridad y comodidad, la creación de nuevas reservas está deshabilitada en celulares. Por favor, usa un computador para agendar.");
      return; 
    }

    limpiarFormulario();
    setFechaInicio(selectInfo.startStr);
    setFechaFin(selectInfo.endStr);
    setModoModal('crear');
    setMostrarModal(true);
  };

  const handleEventClick = (clickInfo: any) => {
    const resId = clickInfo.event.id;
    const datos = clickInfo.event.extendedProps;

    setIdReservaSeleccionada(resId);
    setNombreSocio(datos.nombreSocio);
    setTelefono(datos.telefono);
    setComentario(datos.comentario);
    setTipoCabana(datos.tipoCabana);
    setFechaInicio(datos.fechaInicio);
    setFechaFin(datos.fechaFin);
    
    setErrorForm(null);
    setModoModal('ver');
    setMostrarModal(true);
  };

  const handleGuardarReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setErrorForm(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setErrorForm("Sesión caducada. Inicia sesión nuevamente.");
      setGuardando(false);
      return;
    }

    const { error } = await supabase.from("reservas").insert({
      tipo_cabana: tipoCabana,
      nombre_socio: nombreSocio,
      telefono: telefono,
      comentario: comentario,
      fecha_inicio: fechaInicio,
      fecha_fin: fechaFin,
      creado_por: user.id
    });

    if (error) {
      setErrorForm(error.message);
    } else {
      cerrarModal();
      cargarReservas(); 
    }
    setGuardando(false);
  };

  const handleActualizarReserva = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idReservaSeleccionada) return;
    setGuardando(true);
    setErrorForm(null);

    const { error } = await supabase.from("reservas")
      .update({
        tipo_cabana: tipoCabana,
        nombre_socio: nombreSocio,
        telefono: telefono,
        comentario: comentario
      })
      .eq("id", idReservaSeleccionada);

    if (error) {
      setErrorForm(error.message);
    } else {
      cerrarModal();
      cargarReservas();
    }
    setGuardando(false);
  };

  const handleEliminarReserva = async () => {
    if (!idReservaSeleccionada) return;
    if (!confirm(`¿Estás seguro de que deseas eliminar la reserva de ${nombreSocio}?`)) return;

    setGuardando(true);
    const { error } = await supabase.from("reservas").delete().eq("id", idReservaSeleccionada);

    if (error) {
      setErrorForm(error.message);
    } else {
      cerrarModal();
      cargarReservas();
    }
    setGuardando(false);
  };

  const limpiarFormulario = () => {
    setIdReservaSeleccionada(null);
    setNombreSocio("");
    setTelefono("");
    setComentario("");
    setTipoCabana("");
    setFechaInicio("");
    setFechaFin("");
    setErrorForm(null);
  };

  const cerrarModal = () => {
    setMostrarModal(false);
    limpiarFormulario();
  };

  return (
    <div className="position-relative">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-3 mb-md-4">
        <div className="mb-2 mb-md-0">
          <h2 className="fw-bold m-0 fs-3 fs-md-2">Control de Ocupación</h2>
          <p className="text-muted small mb-0">Toca una reserva existente para ver la ficha del socio.</p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <span className="badge bg-primary d-flex align-items-center">Express (Máx 2d)</span>
          <span className="badge bg-success d-flex align-items-center">Normal (Máx 14d)</span>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-body p-2 p-md-4 bg-white rounded">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            locale="es"
            firstDay={1}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={3}
            select={handleDateSelect}
            eventClick={handleEventClick}
            events={reservas}
            height="auto" /* Ajuste dinámico de altura para no crear dobles barras de scroll en celular */
            contentHeight="auto"
            headerToolbar={{
              left: 'prev,next',
              center: 'title',
              right: 'today'
            }}
            buttonText={{ today: 'Hoy' }}
          />
        </div>
      </div>

      {mostrarModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable px-2 px-md-0">
            <div className="modal-content shadow-lg border-0">
              
              <div className="modal-header bg-light">
                <h5 className="modal-title fw-bold">
                  {modoModal === 'crear' && "Registrar Socio"}
                  {modoModal === 'ver' && "Ficha de la Reserva"}
                  {modoModal === 'editar' && "Modificar Datos"}
                </h5>
                <button type="button" className="btn-close" onClick={cerrarModal}></button>
              </div>
              
              <form onSubmit={modoModal === 'crear' ? handleGuardarReserva : handleActualizarReserva}>
                <div className="modal-body">
                  {errorForm && (
                    <div className="alert alert-danger small p-2 fw-semibold mb-3">
                      {errorForm}
                    </div>
                  )}
                  
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Rango de Fechas</label>
                    <input type="text" className="form-control bg-light text-muted" value={`${fechaInicio} hasta ${fechaFin}`} disabled />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Categoría de Cabaña</label>
                    <select 
                      className="form-select" 
                      required 
                      disabled={modoModal === 'ver'} 
                      value={tipoCabana} 
                      onChange={(e) => setTipoCabana(e.target.value)}
                    >
                      <option value="">-- Seleccione --</option>
                      <option value="express">Cabaña Express (Máx 2 días)</option>
                      <option value="normal">Cabaña Normal (Máx 14 días)</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre del Socio Titular</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      required 
                      disabled={modoModal === 'ver'}
                      value={nombreSocio} 
                      onChange={(e) => setNombreSocio(e.target.value)} 
                      placeholder="Nombre y Apellido" 
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Número de Teléfono</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      required 
                      disabled={modoModal === 'ver'}
                      value={telefono} 
                      onChange={(e) => setTelefono(e.target.value)} 
                      placeholder="+56 9 1234 5678" 
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Comentarios / Observaciones</label>
                    <textarea 
                      className="form-control" 
                      rows={2}
                      disabled={modoModal === 'ver'}
                      value={comentario} 
                      onChange={(e) => setComentario(e.target.value)} 
                      placeholder="Detalles adicionales, equipamiento extra, etc."
                    />
                  </div>
                </div>
                
                <div className="modal-footer bg-light border-0 d-flex flex-wrap gap-2 justify-content-between">
                  <div className="w-100 d-md-none mb-2">
                    {/* Botones de acción principal ocupan el 100% del ancho en móviles */}
                    {modoModal === 'crear' && (
                      <button type="submit" className="btn btn-primary fw-semibold w-100" disabled={guardando}>
                        {guardando ? "Registrando..." : "Confirmar Reserva"}
                      </button>
                    )}
                    {modoModal === 'ver' && (
                      <button type="button" className="btn btn-warning fw-semibold text-dark w-100" onClick={() => setModoModal('editar')}>
                        Editar Datos
                      </button>
                    )}
                    {modoModal === 'editar' && (
                      <button type="submit" className="btn btn-success fw-semibold w-100" disabled={guardando}>
                        {guardando ? "Guardando..." : "Guardar Cambios"}
                      </button>
                    )}
                  </div>

                  <div className="d-flex w-100 w-md-auto justify-content-between">
                     {modoModal !== 'crear' && (
                      <button 
                        type="button" 
                        className="btn btn-danger fw-semibold w-md-auto me-2" 
                        onClick={handleEliminarReserva}
                        disabled={guardando}
                      >
                        Eliminar
                      </button>
                    )}
                    <button type="button" className="btn btn-secondary fw-semibold w-md-auto ms-auto" onClick={cerrarModal}>
                      {modoModal === 'ver' ? "Cerrar" : "Cancelar"}
                    </button>
                  </div>
                  
                  {/* Botones de acción principal en PC (ocultos en móvil) */}
                  <div className="d-none d-md-flex gap-2">
                    {modoModal === 'crear' && (
                      <button type="submit" className="btn btn-primary fw-semibold" disabled={guardando}>
                        {guardando ? "Registrando..." : "Confirmar Reserva"}
                      </button>
                    )}
                    {modoModal === 'ver' && (
                      <button type="button" className="btn btn-warning fw-semibold text-dark" onClick={() => setModoModal('editar')}>
                        Editar Datos
                      </button>
                    )}
                    {modoModal === 'editar' && (
                      <button type="submit" className="btn btn-success fw-semibold" disabled={guardando}>
                        {guardando ? "Guardando..." : "Guardar Cambios"}
                      </button>
                    )}
                  </div>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}