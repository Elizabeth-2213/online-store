import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { emailOk } from "../utils/helpers";

function datosDelPerfil({ nombre, apellidos, email, telefono }) {
  return { nombre, apellidos, email, telefono };
}

export default function Perfil() {
  const { usuario, leerPerfil, actualizarPerfil, notificar } = useApp();
  const [f, setF] = useState(() => datosDelPerfil(usuario));
  const [err, setErr] = useState({});
  const [ocupado, setOcupado] = useState(true);
  const [errorApi, setErrorApi] = useState("");

  useEffect(() => {
    const control = new AbortController();
    leerPerfil(control.signal)
      .then((datos) => {
        if (!control.signal.aborted) setF(datosDelPerfil(datos));
      })
      .catch((error) => {
        if (!control.signal.aborted) setErrorApi(error.message);
      })
      .finally(() => {
        if (!control.signal.aborted) setOcupado(false);
      });
    return () => control.abort();
  }, [leerPerfil]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const hayCambios = Object.keys(f).some((campo) => f[campo] !== usuario[campo]);

  function descartar() {
    setF(datosDelPerfil(usuario));
    setErr({});
  }

  const enviar = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.nombre.trim()) er.nombre = "Campo obligatorio";
    if (!f.apellidos.trim()) er.apellidos = "Campo obligatorio";
    if (!emailOk(f.email)) er.email = "Correo no válido";
    if (!/^\d{10}$/.test(f.telefono)) er.telefono = "Debe tener 10 dígitos";
    setErr(er);
    if (Object.keys(er).length) return;
    setOcupado(true);
    setErrorApi("");
    try {
      const perfil = await actualizarPerfil(f);
      setF(datosDelPerfil(perfil));
      notificar("Cambios guardados.");
    } catch (error) {
      setErrorApi(error.message);
    } finally {
      setOcupado(false);
    }
  }
  const campo = (k, label) => (
    <label>{label}<input value={f[k]} onChange={set(k)} />{err[k] && <small className="msg-error">{err[k]}</small>}</label>
  );

  return (
    <section className="seccion estrecha">
      <h2 className="titulo-seccion">Mi perfil</h2>
            {errorApi && <p className="msg-error" role="alert">{errorApi}</p>}
      <form className="form" onSubmit={enviar} noValidate>
        <div className="fila2">{campo("nombre", "Nombre")}{campo("apellidos", "Apellidos")}</div>
        {campo("email", "Correo")}
        {campo("telefono", "Teléfono")}
        <div className="acciones-perfil">
          <button className="btn" type="submit" disabled={ocupado}>Guardar cambios</button>
          <button className="btn claro" type="button" onClick={descartar}
            disabled={!hayCambios && Object.keys(err).length === 0}>
            Descartar cambios
          </button>
        </div>
      </form>
    </section>
  );
}
