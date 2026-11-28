import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const valoresIniciales = {
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
  password: "",
  confirmacion: "",
};

export default function Acceso({ registro = false, onRegistro}) {
  const navigate = useNavigate();
  const [datos, setDatos] = useState(valoresIniciales);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  function actualizarCampo(evento) {
    const { name, value } = evento.target;
    setDatos((actuales) => ({ ...actuales, [name]: value }));
    setMensaje("");
    setError("");
  }

  function enviarFormulario(evento) {
    evento.preventDefault();
    setError("");
    setMensaje("");

    if (registro && (!datos.nombre.trim() || !datos.apellidos.trim())) {
      setError("Escribe tu nombre y apellidos.");
      return;
    }

    if (registro && !/\d/.test(datos.telefono)) {
      setError("Escribe tu número de teléfono.");
      return;
    }

    if (!datos.password.trim()) {
      setError("Escribe tu contraseña.");
      return;
    }

    if (registro && datos.password !== datos.confirmacion) {
      setError("Las contraseñas deben coincidir.");
      return;
    }

    if (registro) {
      onRegistro({
        nombre: datos.nombre.trim(),
        apellidos: datos.apellidos.trim(),
        email: datos.email.trim(),
        telefono: datos.telefono.trim(),
      });

      navigate("/mi-cuenta", { replace: true });
      return;
    }

    setMensaje(
      "Formulario de acceso validado. La verificación de la cuenta está pendiente de conectar a la API."
    );
  }

  return (
    <main className="pagina-acceso">
      <h1>{registro ? "Crear cuenta" : "Iniciar sesión"}</h1>

      <form className="form-direccion form-acceso" onSubmit={enviarFormulario}>
        {registro && (
          <>
            <label>
              Nombre
              <input
                name="nombre"
                autoComplete="given-name"
                value={datos.nombre}
                onChange={actualizarCampo}
                required
              />
            </label>

            <label>
              Apellidos
              <input
                name="apellidos"
                autoComplete="family-name"
                value={datos.apellidos}
                onChange={actualizarCampo}
                required
              />
            </label>

            <label>
              Teléfono
              <input
                type="tel"
                name="telefono"
                autoComplete="tel"
                value={datos.telefono}
                onChange={actualizarCampo}
                required
              />
            </label>
          </>
        )}

        <label>
          Correo electrónico
          <input
            type="email"
            name="email"
            autoComplete={registro ? "email" : "username"}
            value={datos.email}
            onChange={actualizarCampo}
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            name="password"
            autoComplete={registro ? "new-password" : "current-password"}
            value={datos.password}
            onChange={actualizarCampo}
            required
          />
        </label>

        {registro && (
          <label>
            Confirmar contraseña
            <input
              type="password"
              name="confirmacion"
              autoComplete="new-password"
              value={datos.confirmacion}
              onChange={actualizarCampo}
              aria-invalid={datos.confirmacion !== "" && datos.confirmacion !== datos.password}
              required
            />
          </label>
        )}

        {error && <p role="alert">{error}</p>}

        <button type="submit" className="boton-agregar">
          {registro ? "Crear cuenta" : "Iniciar sesión"}
        </button>

        {mensaje && <p role="status">{mensaje}</p>}
      </form>

      <p>
        {registro ? "¿Ya tienes cuenta? " : "¿Primera vez en Hilvana? "}
        <Link to={registro ? "/login" : "/registro"}>
          {registro ? "Inicia sesión" : "Crea tu cuenta"}
        </Link>
      </p>
    </main>
  );
}