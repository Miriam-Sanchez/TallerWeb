import { useState, useEffect } from "react";

const API = "http://localhost:8000/api/v1/taller";

export default function Vehiculos() {
  const [vehiculos, setVehiculos] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState({
    placa: "",
    marca: "",
    modelo: "",
    anio: "",
    color: "",
    kilometraje: 0,
    vin: "",
    cliente_id: "",
  });
  const [toast, setToast] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setCargando(true);
    try {
      const res = await fetch(`${API}/vehiculos`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setVehiculos(data);
    } catch (err) {
      console.error("Error al cargar vehículos:", err);
      mostrarToast("❌ No se pudo conectar al servidor");
    } finally {
      setCargando(false);
    }
  }

  async function guardar(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/vehiculos/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          cliente_id: parseInt(form.cliente_id),
          anio: parseInt(form.anio),
          kilometraje: parseInt(form.kilometraje) || 0,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Error al guardar");
      }
      setModalAbierto(false);
      setForm({ placa: "", marca: "", modelo: "", anio: "", color: "", kilometraje: 0, vin: "", cliente_id: "" });
      mostrarToast("Vehículo guardado ✅");
      cargar();
    } catch (err) {
      mostrarToast(`❌ ${err.message}`);
    }
  }

  async function eliminar(id) {
    if (!confirm("¿Eliminar este vehículo?")) return;
    try {
      const res = await fetch(`${API}/vehiculos/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar");
      mostrarToast("Vehículo eliminado 🗑️");
      cargar();
    } catch (err) {
      mostrarToast(`❌ ${err.message}`);
    }
  }

  function mostrarToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  const filtrados = vehiculos.filter((v) =>
    [v.placa, v.marca, v.modelo, v.color]
      .some((val) => val?.toLowerCase().includes(busqueda.toLowerCase()))
  );

  return (
    <div className="tab-content">
      <div className="section-header">
        <h2>Vehículos</h2>
        <button className="btn-add" onClick={() => setModalAbierto(true)}>
          + Nuevo Vehículo
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Buscar por placa, marca, modelo o color..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Placa</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Año</th>
              <th>Color</th>
              <th>Kilometraje</th>
              <th>Cliente ID</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="9" className="loading">Cargando...</td>
              </tr>
            ) : filtrados.length === 0 ? (
              <tr>
                <td colSpan="9" className="loading">Sin resultados</td>
              </tr>
            ) : (
              filtrados.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{v.placa}</td>
                  <td>{v.marca}</td>
                  <td>{v.modelo}</td>
                  <td>{v.anio}</td>
                  <td>{v.color ?? "—"}</td>
                  <td>{v.kilometraje}</td>
                  <td>{v.cliente_id}</td>
                  <td>
                    <button className="btn-delete" onClick={() => eliminar(v.id)}>
                      🗑️ Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <div className="modal">
         <div className="modal-content" style={{ maxWidth: "500px" }}>
           <div className="modal-header">
             <h3>Registrar Vehículo</h3>
             <span className="close" onClick={() => setModalAbierto(false)}>×</span>
           </div>
           <form onSubmit={guardar}>
             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 20px" }}>
             
              <div className="form-group">
                <label>Placa *</label>
                <input required placeholder="Ej: ABC-123" value={form.placa}
                  onChange={(e) => setForm({ ...form, placa: e.target.value })} />
             </div>

             <div className="form-group">
               <label>Año *</label>
               <input required type="number" placeholder="Ej: 2020" min="1900" max="2100" value={form.anio}
                 onChange={(e) => setForm({ ...form, anio: e.target.value })} />
             </div>

             <div className="form-group">
               <label>Marca *</label>
               <input required value={form.marca}
                 onChange={(e) => setForm({ ...form, marca: e.target.value })} />
             </div>

             <div className="form-group">
               <label>Modelo *</label>
               <input required value={form.modelo}
                 onChange={(e) => setForm({ ...form, modelo: e.target.value })} />
             </div>

             <div className="form-group">
               <label>Color</label>
               <input value={form.color}
                 onChange={(e) => setForm({ ...form, color: e.target.value })} />
             </div>

             <div className="form-group">
               <label>Kilometraje</label>
               <input type="number" min="0" value={form.kilometraje}
                 onChange={(e) => setForm({ ...form, kilometraje: e.target.value })} />
             </div>

              <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                <label>VIN</label>
                <input placeholder="Número de identificación (opcional)" value={form.vin}
                  onChange={(e) => setForm({ ...form, vin: e.target.value })} />
             </div>

             <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                 <label>ID del Cliente *</label>
                 <input required type="number" min="1" value={form.cliente_id}
                   onChange={(e) => setForm({ ...form, cliente_id: e.target.value })} />
             </div>

             </div>
             <button type="submit" className="btn-submit" style={{ marginTop: "8px" }}>
              💾 Guardar Vehículo
             </button>
           </form>
          </div>
        </div>
      )}

      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}
