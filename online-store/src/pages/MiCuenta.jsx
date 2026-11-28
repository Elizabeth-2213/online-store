import { useState } from "react";
import { Link } from "react-router-dom";

export default function MiCuenta({ sesion, perfil, setPerfil, cerrarSesion }) {
  const [formulario, setFormulario] = useState(perfil);
  const [mensaje, setMensaje] = useState("");

  function actualizarCampo(evento) {
    const { name, value } = evento.target;

    setFormulario((actual) => ({ ...actual, [name]: value }));
    setMensaje("");
  }

  function guardarPerfil(evento) {
    evento.preventDefault();

    const datos = {
      nombre: formulario.nombre.trim(),
      apellidos: formulario.apellidos.trim(),
      email: formulario.email.trim(),
      telefono: formulario.telefono.trim(),
    };

    if (!datos.nombre || !datos.apellidos) {
      setMensaje("Escribe tu nombre y apellidos antes de guardar.");
      return;
    }

    if (!/\d/.test(datos.telefono)) {
      setMensaje("Escribe un número de teléfono.");
      return;
    }

    setPerfil(datos);
    setFormulario(datos);
    setMensaje("Tus cambios se guardaron.");
  }

  function descartarCambios() {
    setFormulario(perfil);
    setMensaje("Se recuperaron los últimos datos guardados.");
  }

  return (
    <main className="pagina-bolsa">
      <h1>Mi cuenta</h1>

      {sesion ? (
        <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
      ) : (
        <p>
          <Link to="/login">Iniciar sesión</Link>
          {" · "}
          <Link to="/registro">Crear cuenta</Link>
        </p>
      )}

      <nav className="menu-cuenta" aria-label="Secciones de mi cuenta">
        <Link to="/mi-cuenta" aria-current="page">Perfil</Link>
        <Link to="/direcciones">Mis direcciones</Link>
        <Link to="/mis-pedidos">Mis pedidos</Link>
      </nav>

      <form className="form-direccion form-perfil" onSubmit={guardarPerfil}>
        <h2>Datos personales</h2>

        <label>
          Nombre
          <input
            name="nombre"
            autoComplete="given-name"
            value={formulario.nombre}
            onChange={actualizarCampo}
            required
          />
        </label>

        <label>
          Apellidos
          <input
            name="apellidos"
            autoComplete="family-name"
            value={formulario.apellidos}
            onChange={actualizarCampo}
            required
          />
        </label>

        <label>
          Correo electrónico
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={formulario.email}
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
            value={formulario.telefono}
            onChange={actualizarCampo}
            required
          />
        </label>

        <button className="boton-agregar" type="submit">
          Guardar cambios
        </button>

        <button type="button" onClick={descartarCambios}>
          Descartar cambios
        </button>

        <p role="status">{mensaje}</p>
      </form>
    </main>
  );
}