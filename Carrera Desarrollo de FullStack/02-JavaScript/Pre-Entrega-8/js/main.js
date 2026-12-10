// PRE-ENTREGA 8: Sincronización de estado entre DOM y Storage

const CLAVE_STORAGE = "simuladorUsuariosPreEntrega8";

const usuariosIniciales = [
  { id: 1, nombre: "Administrador", activo: true },
  { id: 2, nombre: "Acceso general", activo: true },
  { id: 3, nombre: "Invitado", activo: true },
  { id: 4, nombre: "Soporte", activo: true },
  { id: 5, nombre: "Personal", activo: false }
];

// Recupera los datos persistidos. Si todavía no existen, utiliza los iniciales.
function recuperarUsuarios() {
  try {
    const datosGuardados = localStorage.getItem(CLAVE_STORAGE);
    const usuariosParseados = datosGuardados === null
      ? null
      : JSON.parse(datosGuardados);

    return Array.isArray(usuariosParseados)
      ? usuariosParseados
      : usuariosIniciales.map((usuario) => ({ ...usuario }));
  } catch {
    return usuariosIniciales.map((usuario) => ({ ...usuario }));
  }
}

let usuarios = recuperarUsuarios();

const formularioUsuario = document.querySelector("#formularioUsuario");
const nombreUsuario = document.querySelector("#nombreUsuario");
const mensajeFormulario = document.querySelector("#mensajeFormulario");
const listaUsuarios = document.querySelector("#listaUsuarios");
const estadoLista = document.querySelector("#estadoLista");
const buscarUsuario = document.querySelector("#buscarUsuario");
const filtroEstado = document.querySelector("#filtroEstado");
const totalUsuarios = document.querySelector("#totalUsuarios");
const usuariosActivos = document.querySelector("#usuariosActivos");
const usuariosInactivos = document.querySelector("#usuariosInactivos");
const vaciarUsuarios = document.querySelector("#vaciarUsuarios");

function guardarUsuarios() {
  try {
    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(usuarios));
    return true;
  } catch {
    mostrarMensaje("No se pudieron guardar los cambios en este navegador.", true);
    return false;
  }
}

function mostrarMensaje(texto, esError = false) {
  mensajeFormulario.textContent = texto;
  mensajeFormulario.classList.toggle("mensaje--error", esError);
}

function escaparHTML(valor) {
  return String(valor).replace(/[&<>"']/g, (caracter) => {
    const entidades = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return entidades[caracter];
  });
}

function actualizarResumen() {
  const total = usuarios.length;
  const activos = usuarios.filter(({ activo }) => activo).length;
  const inactivos = total - activos;

  totalUsuarios.textContent = total;
  usuariosActivos.textContent = activos;
  usuariosInactivos.textContent = inactivos;
}

function obtenerUsuariosFiltrados() {
  const texto = buscarUsuario.value.trim().toLocaleLowerCase();
  const estado = filtroEstado.value;

  return usuarios.filter(({ nombre, activo }) => {
    const coincideNombre = nombre.toLocaleLowerCase().includes(texto);
    const coincideEstado = estado === "todos"
      || (estado === "activos" ? activo : !activo);

    return coincideNombre && coincideEstado;
  });
}

function renderizarUsuarios() {
  const usuariosVisibles = obtenerUsuariosFiltrados();

  listaUsuarios.innerHTML = usuariosVisibles.map((usuario) => {
    // Destructuring: extraemos las propiedades del objeto usuario.
    const { id, nombre, activo } = usuario;
    const nombreSeguro = escaparHTML(nombre);
    const inicial = escaparHTML(nombre.trim().charAt(0).toUpperCase() || "?");
    const textoEstado = activo ? "Activo" : "Inactivo";
    const claseEstado = activo ? "activo" : "inactivo";
    const textoBoton = activo ? "Desactivar" : "Activar";

    return `
      <article class="usuario" data-id="${id}">
        <div class="usuario__datos">
          <span class="usuario__avatar" aria-hidden="true">${inicial}</span>
          <div>
            <div class="usuario__nombre">${nombreSeguro}</div>
            <div class="usuario__id">Usuario #${id}</div>
            <span class="etiqueta-estado etiqueta-estado--${claseEstado}">${textoEstado}</span>
          </div>
        </div>
        <div class="usuario__acciones">
          <button class="boton boton--accion" type="button" data-accion="estado">${textoBoton}</button>
          <button class="boton boton--accion boton--eliminar" type="button" data-accion="eliminar">Eliminar</button>
        </div>
      </article>
    `;
  }).join("");

  estadoLista.textContent = usuariosVisibles.length === 0
    ? (usuarios.length === 0 ? "Todavía no hay usuarios. Agregá el primero." : "No se encontraron usuarios con esos filtros.")
    : `Mostrando ${usuariosVisibles.length} de ${usuarios.length} usuarios.`;

  actualizarResumen();
}

function sincronizarCambios() {
  guardarUsuarios();
  renderizarUsuarios();
}

formularioUsuario.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const nombre = nombreUsuario.value.trim();

  if (nombre.length < 2) {
    mostrarMensaje("Ingresá un nombre de al menos 2 caracteres.", true);
    nombreUsuario.focus();
    return;
  }

  const nombreDuplicado = usuarios.some(
    (usuario) => usuario.nombre.toLocaleLowerCase() === nombre.toLocaleLowerCase()
  );

  if (nombreDuplicado) {
    mostrarMensaje("Ya existe un usuario con ese nombre.", true);
    nombreUsuario.focus();
    return;
  }

  const siguienteId = usuarios.reduce(
    (mayorId, usuario) => Math.max(mayorId, Number(usuario.id) || 0),
    0
  ) + 1;

  usuarios.push({
    id: siguienteId,
    nombre,
    activo: true
  });

  sincronizarCambios();
  formularioUsuario.reset();
  mostrarMensaje("Usuario agregado y guardado correctamente.");
  nombreUsuario.focus();
});

listaUsuarios.addEventListener("click", (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;

  const tarjeta = boton.closest(".usuario");
  const id = Number(tarjeta?.dataset.id);
  const usuario = usuarios.find((elemento) => elemento.id === id);

  if (!usuario) return;

  const { nombre } = usuario;
  const accion = boton.dataset.accion;

  if (accion === "estado") {
    usuario.activo = !usuario.activo;
    sincronizarCambios();
    mostrarMensaje(`Se actualizó el estado de ${nombre}.`);
  }

  if (accion === "eliminar") {
    usuarios = usuarios.filter((elemento) => elemento.id !== id);
    sincronizarCambios();
    mostrarMensaje(`Se eliminó a ${nombre}.`);
  }
});

buscarUsuario.addEventListener("input", renderizarUsuarios);
filtroEstado.addEventListener("change", renderizarUsuarios);

vaciarUsuarios.addEventListener("click", () => {
  if (usuarios.length === 0) {
    mostrarMensaje("La lista ya está vacía.");
    return;
  }

  usuarios = [];
  sincronizarCambios();
  mostrarMensaje("Se vació la lista y se actualizaron los datos guardados.");
});

// Render inicial: la interfaz se construye con los datos recuperados del Storage.
renderizarUsuarios();
