import { useState } from "react";
import Clientes from "./components/Clientes";
import Vehiculos from "./components/Vehiculos";
import "./App.css";

function App() {
  const [tab, setTab] = useState("clientes");

  return (
    <div className="container">
      <header>
        <h1>🚗 Taller Mecánico</h1>
        <p>Sistema de Gestión de Clientes y Vehículos</p>
      </header>

      <div className="tabs">
        <button
          className={`tab-btn ${tab === "clientes" ? "active" : ""}`}
          onClick={() => setTab("clientes")}
        >
          👥 Clientes
        </button>
        <button
          className={`tab-btn ${tab === "vehiculos" ? "active" : ""}`}
          onClick={() => setTab("vehiculos")}
        >
          🚛 Vehículos
        </button>
      </div>

      {tab === "clientes" ? <Clientes /> : <Vehiculos />}
    </div>
  );
}

export default App;