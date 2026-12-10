const CLAVE_STORAGE = "simuladorUsuariosPreEntrega8";
const formulario = document.querySelector("#formulario-usuario");
const inputNombre = document.querySelector("#nombre");
const inputContrasena = document.querySelector("#contrasena");
const botonAgregar = document.querySelector("#btn-agregar");
const lista = document.querySelector("#lista-usuarios");
const busqueda = document.querySelector("#busqueda");
const filtroEstado = document.querySelector("#filtro-estado");
const mensaje = document.querySelector("#mensaje");
const avisoInicial = document.querySelector("#aviso-inicial");
const estadoCarga = document.querySelector("#estado-carga");
const sinResultados = document.querySelector("#sin-resultados");
const botonVaciar = document.querySelector("#btn-vaciar");
const botonProbarError = document.querySelector("#btn-probar-error");
let usuarios = [];
let siguienteId = 1;
let datosListos = false;

function mostrarMensaje(texto, tipo = "exito") {
  if (typeof Toastify === "function") {
    Toastify({
      text: texto,
      duration: 3200,
      gravity: "top",
      position: "right",
      close: true,
      stopOnFocus: true,
      style: { background: tipo === "error" ? "#8b3838" : "#287344", borderRadius: "8px" }
    }).showToast();
  } else {
    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;
  }
}

function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, caracter => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[caracter]);
}

function guardarUsuarios() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(usuarios));
}

function actualizarResumen() {
  const total = usuarios.length;
  const activos = usuarios.filter(({ activo }) => activo).length;
  document.querySelector("#total-usuarios").textContent = total;
  document.querySelector("#usuarios-activos").textContent = activos;
  document.querySelector("#usuarios-inactivos").textContent = total - activos;
}

function obtenerUsuariosFiltrados() {
  const texto = busqueda.value.trim().toLowerCase();
  const estado = filtroEstado.value;
  return usuarios.filter(usuario => {
    const coincideNombre = usuario.nombre.toLowerCase().includes(texto);
    const coincideEstado = estado === "todos" || (estado === "activos" && usuario.activo) || (estado === "inactivos" && !usuario.activo);
    return coincideNombre && coincideEstado;
  });
}

function renderizarUsuarios() {
  const filtrados = obtenerUsuariosFiltrados();
  lista.innerHTML = filtrados.map(usuario => {
    const tieneContrasena = Boolean(usuario.contrasena);
    return `<li class="usuario" data-id="${usuario.id}">
      <div><span class="usuario-nombre">${escaparHTML(usuario.nombre)}</span>
      <span class="meta ${usuario.activo ? "estado" : "inactivo"}">${usuario.activo ? "Activo" : "Inactivo"}</span>
      <span class="meta ${tieneContrasena ? "" : "pendiente"}">${tieneContrasena ? "Contraseña configurada" : "Contraseña pendiente (cuenta anterior)"}</span></div>
      <div class="acciones"><button type="button" data-accion="estado">${usuario.activo ? "Desactivar" : "Activar"}</button>
      <button type="button" data-accion="clave" class="secundario">${tieneContrasena ? "Cambiar contraseña" : "Asignar contraseña"}</button>
      <button type="button" data-accion="eliminar" class="peligro">Eliminar</button></div>
      <form class="editar-clave" data-form-clave hidden><label class="sr" for="clave-${usuario.id}">Nueva contraseña</label>
      <input id="clave-${usuario.id}" name="nuevaContrasena" type="password" minlength="4" required placeholder="Nueva contraseña (mínimo 4 caracteres)" autocomplete="new-password">
      <button type="submit">Guardar contraseña</button></form></li>`;
  }).join("");
  sinResultados.hidden = filtrados.length !== 0;
  actualizarResumen();
}

function sincronizarCambios() {
  guardarUsuarios();
  renderizarUsuarios();
}

function habilitarControles() {
  datosListos = true;
  [botonAgregar, botonVaciar, busqueda, filtroEstado, botonProbarError].forEach(control => control.disabled = false);
}

function recuperarDatosGuardados() {
  const datos = localStorage.getItem(CLAVE_STORAGE);
  if (!datos) return null;
  const parseados = JSON.parse(datos);
  if (!Array.isArray(parseados)) throw new Error("Los datos guardados no tienen el formato esperado.");
  return parseados;
}

async function cargarUsuarios() {
  estadoCarga.hidden = false;
  estadoCarga.textContent = "Cargando usuarios...";
  try {
    const respuesta = await fetch("./data.json");
    if (!respuesta.ok) throw new Error(`No se pudo cargar data.json (HTTP ${respuesta.status}).`);
    const datos = await respuesta.json();
    if (!Array.isArray(datos)) throw new Error("El archivo JSON no contiene una lista de usuarios.");

    const guardados = recuperarDatosGuardados();
    usuarios = guardados ?? datos;
    if (guardados === null) guardarUsuarios();
    siguienteId = Math.max(0, ...usuarios.map(usuario => Number(usuario.id) || 0)) + 1;
    renderizarUsuarios();
    habilitarControles();
    mostrarMensaje(guardados ? "Usuarios recuperados del almacenamiento local." : "Usuarios cargados desde data.json.");
  } catch (error) {
    console.error("Error al cargar los usuarios:", error);
    try {
      const guardados = recuperarDatosGuardados();
      if (guardados !== null) {
        usuarios = guardados;
        siguienteId = Math.max(0, ...usuarios.map(usuario => Number(usuario.id) || 0)) + 1;
        renderizarUsuarios();
        habilitarControles();
        mostrarMensaje("No se pudo consultar data.json. Se conservaron los usuarios guardados en este navegador.", "error");
      } else {
        usuarios = [];
        renderizarUsuarios();
        mostrarMensaje("No se pudieron cargar los usuarios. Revisá que data.json esté disponible y abrí el proyecto con Live Server.", "error");
      }
    } catch (errorLocal) {
      usuarios = [];
      renderizarUsuarios();
      mostrarMensaje("No se pudieron leer los datos guardados ni cargar data.json.", "error");
    }
  } finally {
    estadoCarga.hidden = true;
  }
}

function esperar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function mostrarAvisoInicial() {
  await esperar(2500);
  avisoInicial.textContent = "Recordatorio: revisá las cuentas sin contraseña y mantené actualizado el estado de los usuarios.";
  avisoInicial.hidden = false;
}

formulario.addEventListener("submit", async evento => {
  evento.preventDefault();
  if (!datosListos) return;
  botonAgregar.disabled = true;
  try {
    const nombre = inputNombre.value.trim();
    const contrasena = inputContrasena.value;
    if (nombre.length < 2) throw new Error("El nombre debe tener al menos 2 caracteres.");
    if (contrasena.length < 4) throw new Error("La contraseña debe tener al menos 4 caracteres.");
    if (usuarios.some(usuario => usuario.nombre.toLowerCase() === nombre.toLowerCase())) throw new Error("Ya existe un usuario con ese nombre.");
    usuarios.push({ id: siguienteId++, nombre, contrasena, activo: true });
    sincronizarCambios();
    formulario.reset();
    mostrarMensaje("Usuario agregado correctamente.");
  } catch (error) {
    mostrarMensaje(error.message || "No se pudo agregar el usuario.", "error");
  } finally {
    botonAgregar.disabled = false;
  }
});

lista.addEventListener("click", evento => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const elemento = boton.closest(".usuario");
  const id = Number(elemento.dataset.id);
  const usuario = usuarios.find(item => item.id === id);
  if (!usuario) return;
  try {
    if (boton.dataset.accion === "estado") {
      usuario.activo = !usuario.activo;
      sincronizarCambios();
      mostrarMensaje(`La cuenta de ${usuario.nombre} ahora está ${usuario.activo ? "activa" : "inactiva"}.`);
    } else if (boton.dataset.accion === "eliminar") {
      usuarios = usuarios.filter(item => item.id !== id);
      sincronizarCambios();
      mostrarMensaje("Usuario eliminado.");
    } else if (boton.dataset.accion === "clave") {
      const formClave = elemento.querySelector("[data-form-clave]");
      formClave.hidden = !formClave.hidden;
      formClave.querySelector("input").focus();
    }
  } catch (error) {
    mostrarMensaje("No se pudo completar la operación.", "error");
  } finally {
    // El bloque finally se ejecuta al finalizar la operación.
  }
});

lista.addEventListener("submit", evento => {
  if (!evento.target.matches("[data-form-clave]")) return;
  evento.preventDefault();
  const formClave = evento.target;
  const id = Number(formClave.closest(".usuario").dataset.id);
  const usuario = usuarios.find(item => item.id === id);
  const nuevaContrasena = formClave.elements.nuevaContrasena.value;
  try {
    if (nuevaContrasena.length < 4) throw new Error("La contraseña debe tener al menos 4 caracteres.");
    usuario.contrasena = nuevaContrasena;
    sincronizarCambios();
    mostrarMensaje(`Contraseña actualizada para ${usuario.nombre}.`);
  } catch (error) {
    mostrarMensaje(error.message || "No se pudo actualizar la contraseña.", "error");
  } finally {
    formClave.reset();
  }
});

busqueda.addEventListener("input", renderizarUsuarios);
filtroEstado.addEventListener("change", renderizarUsuarios);
botonVaciar.addEventListener("click", () => {
  if (!usuarios.length) return mostrarMensaje("La lista ya está vacía.", "error");
  usuarios = [];
  sincronizarCambios();
  mostrarMensaje("Se vació la lista de usuarios.");
});

botonProbarError.addEventListener("click", async evento => {
  const boton = evento.currentTarget;
  boton.disabled = true;
  try {
    await esperar(500);
    throw new Error("Error de prueba: se comprobó el funcionamiento del bloque catch.");
  } catch (error) {
    mostrarMensaje(error.message, "error");
  } finally {
    boton.disabled = false;
  }
});

cargarUsuarios();
mostrarAvisoInicial();
