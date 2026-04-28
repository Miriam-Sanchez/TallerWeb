import { useState, useEffect } from "react";

const API = "http://localhost:8000/api/v1/taller";

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    direccion: "",
  });
  const [toast, setToast] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    cargar();
  }, []);

  async function cargar() {
    setCargando(true);
    try {
      const res = await fetch(`${API}/clientes`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setClientes(data);
    } catch (err) {
      console.error("Error al cargar clientes:", err);
      mostrarToast("❌ No se pudo conectar al servidor");
    } finally {
      setCargando(false);
    }
  }

  async function guardar(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/clientes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Error al guardar");
      }
      setModalAbierto(false);
      setForm({ nombre: "", apellido: "", email: "", telefono: "", direccion: "" });
      mostrarToast("Cliente guardado ✅");
      cargar();
    } catch (err) {
      mostrarToast(`❌ ${err.message}`);
    }
  }

  async function eliminar(id) {
    if (!confirm("¿Eliminar este cliente?")) return;
    try {
      const res = await fetch(`${API}/clientes/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("No se pudo eliminar");
      mostrarToast("Cliente eliminado 🗑️");
      cargar();
    } catch (err) {
      mostrarToast(`❌ ${err.message}`);
    }
  }

  function mostrarToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  const filtrados = clientes.filter((c) =>
    `${c.nombre} ${c.apellido} ${c.email}`
      .toLowerCase()
      .includes(busqueda.toLowerCase())
  );

  return (
    <div className="tab-content">
      <div className="section-header">
        <h2>Clientes</h2>
        <button className="btn-add" onClick={() => setModalAbierto(true)}>
          + Nuevo Cliente
        </button>
      </div>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Buscar por nombre, apellido o email..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Teléfono</th>
              <th>Email</th>
              <th>Dirección</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7" className="loading">Cargando...</td>
              </tr>
            ) : filtrados.length === 0 ? (
              <tr>
                <td colSpan="7" className="loading">Sin resultados</td>
              </tr>
            ) : (
              filtrados.map((c) => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.nombre}</td>
                  <td>{c.apellido}</td>
                  <td>{c.telefono ?? "—"}</td>
                  <td>{c.email}</td>
                  <td>{c.direccion ?? "—"}</td>
                  <td>
                    <button className="btn-delete" onClick={() => eliminar(c.id)}>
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
          <div className="modal-content">
            <div className="modal-header">
              <h3>Registrar Cliente</h3>
              <span className="close" onClick={() => setModalAbierto(false)}>×</span>
            </div>
            <form onSubmit={guardar}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  required
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Apellido *</label>
                <input
                  required
                  value={form.apellido}
                  onChange={(e) => setForm({ ...form, apellido: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  value={form.telefono}
                  onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input
                  value={form.direccion}
                  onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                />
              </div>
              <button type="submit" className="btn-submit">💾 Guardar Cliente</button>
            </form>
          </div>
        </div>
      )}

      {toast && <div className="toast show">{toast}</div>}
    </div>
  );
}
