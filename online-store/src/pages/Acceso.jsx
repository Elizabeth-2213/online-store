import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { iniciarSesion, registrarCuenta } from "../services/authApi";

const valoresIniciales = {
  nombre: "",
  apellidos: "",
  email: "",
  telefono: "",
  password: "",
  confirmacion: "",
};

export default function Acceso({ registro = false, onInicioSesion }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const destino = state?.destino === "/direcciones" ? "/direcciones" : "/mi-cuenta";
  const [datos, setDatos] = useState(valoresIniciales);
  const [mensaje, setMensaje] = useState(state?.mensaje ?? "");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const solicitud = useRef(null);

  useEffect(() => () => solicitud.current?.abort(), []);

  function actualizarCampo(evento) {
    const { name, value } = evento.target;
    setDatos((actuales) => ({ ...actuales, [name]: value }));
    setMensaje("");
    setError("");
  }

  async function enviarFormulario(evento) {
    evento.preventDefault();
    if (enviando) return;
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

    const controller = new AbortController();
    solicitud.current = controller;
    setEnviando(true);
    try {
      const credenciales = { email: datos.email.trim(), password: datos.password };
      if (registro) {
        await registrarCuenta({
          ...credenciales,
          nombre: datos.nombre.trim(),
          apellidos: datos.apellidos.trim(),
          telefono: datos.telefono.trim(),
        }, controller.signal);
        navigate("/login", {
          replace: true,
          state: { destino, mensaje: "Tu cuenta ya está registrada. Inicia sesión para continuar." },
        });
      } else {
        const sesion = await iniciarSesion(credenciales, controller.signal);
        onInicioSesion(sesion);
        navigate(destino, { replace: true });
      }
    } catch (error) {
      if (!controller.signal.aborted) setError(error.message);
    } finally {
      if (!controller.signal.aborted) setEnviando(false);
    }
  }

  return (
    <main className="pagina-acceso">
      <h1>{registro ? "Crear cuenta" : "Iniciar sesión"}</h1>

      <form className="form-direccion form-acceso" onSubmit={enviarFormulario} aria-busy={enviando}>
        {registro && (
          <>
            <label>
              Nombre
              <input
                name="nombre"
                autoComplete="given-name"
                value={datos.nombre}
                onChange={actualizarCampo} disabled={enviando}
                required
              />
            </label>

            <label>
              Apellidos
              <input
                name="apellidos"
                autoComplete="family-name"
                value={datos.apellidos}
                onChange={actualizarCampo} disabled={enviando}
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
                onChange={actualizarCampo} disabled={enviando}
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
            onChange={actualizarCampo} disabled={enviando}
            required
          />
        </label>

        <label>
          Contraseña
          <input
            type="password"
            name="password"
            autoComplete={registro ? "new-password" : "current-password"}
            minLength={registro ? 8 : undefined}
            maxLength={128}
            value={datos.password}
            onChange={actualizarCampo} disabled={enviando}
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
              onChange={actualizarCampo} disabled={enviando}
              aria-invalid={datos.confirmacion !== "" && datos.confirmacion !== datos.password}
              required
            />
          </label>
        )}

        {error && <p role="alert">{error}</p>}

        <button type="submit" className="boton-agregar" disabled={enviando}>
          {enviando ? "Enviando…" : registro ? "Crear cuenta" : "Iniciar sesión"}
        </button>

        {mensaje && <p role="status">{mensaje}</p>}
      </form>

      <p>
        {registro ? "¿Ya tienes cuenta? " : "¿Primera vez en Hilvana? "}
        <Link to={registro ? "/login" : "/registro"} state={{ destino }}>
          {registro ? "Inicia sesión" : "Crea tu cuenta"}
        </Link>
      </p>
    </main>
  );
}