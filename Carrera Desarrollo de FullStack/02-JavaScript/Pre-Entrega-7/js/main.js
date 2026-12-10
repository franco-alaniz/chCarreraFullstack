// ==========================================
// 1. CLASE Y MODELO DE USUARIO
// ==========================================

class Usuario {
    constructor(id, nombre, clave, activo) {
        this.id = id;
        this.nombre = nombre;
        this.clave = clave;
        this.activo = activo;
    }

    validarAcceso(claveIngresada) {
        return this.clave === claveIngresada && this.activo;
    }

    cambiarEstado() {
        this.activo = !this.activo;
    }
}

// ==========================================
// 2. ARRAY DE OBJETOS
// ==========================================

const usuarios = [
    new Usuario(1, "Administrador", "Promo2026", true),
    new Usuario(2, "Acceso general", "Acceso2026", true),
    new Usuario(3, "Invitado", "Invitado2026", true),
    new Usuario(4, "Soporte", "Admin2026", true),
    new Usuario(5, "Personal", "Aprobamesileiste2026", false)
];

let siguienteId = Math.max(...usuarios.map(usuario => usuario.id)) + 1;

// 3. SELECCIÓN DE ELEMENTOS DEL DOM
// ==========================================

const formularioUsuario = document.querySelector("#formulario-usuario");
const inputNombre = document.querySelector("#nombre");
const inputClave = document.querySelector("#clave");

const contenedorUsuarios = document.querySelector("#contenedor-usuarios");
const inputBusqueda = document.querySelector("#busqueda");

const totalUsuarios = document.querySelector("#total-usuarios");
const totalActivos = document.querySelector("#total-activos");
const totalInactivos = document.querySelector("#total-inactivos");

const mensaje = document.querySelector("#mensaje");

const formularioAcceso = document.querySelector("#formulario-acceso");
const inputClavePrueba = document.querySelector("#clave-prueba");
const resultadoAcceso = document.querySelector("#resultado-acceso");

// ==========================================
// 4. FUNCIONES AUXILIARES
// ==========================================

// Evita que los datos ingresados se interpreten como HTML.
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caracter];
    });
}

// Muestra mensajes dentro de la interfaz.
function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = `mensaje visible ${tipo}`;
}

// ==========================================
// 5. ACTUALIZAR RESUMEN
// ==========================================

function actualizarResumen() {
    const activos = usuarios.filter(usuario => usuario.activo).length;
    const inactivos = usuarios.length - activos;

    totalUsuarios.textContent = usuarios.length;
    totalActivos.textContent = activos;
    totalInactivos.textContent = inactivos;
}

// ==========================================
// 6. RENDERIZADO DINÁMICO
// ==========================================

function renderizarUsuarios(lista = usuarios) {
    if (lista.length === 0) {
        contenedorUsuarios.innerHTML = `
            <div class="sin-resultados">
                No se encontraron usuarios para mostrar.
            </div>
        `;

        return;
    }

    contenedorUsuarios.innerHTML = lista.map(usuario => {
        const estado = usuario.activo ? "Activo" : "Inactivo";
        const claseEstado = usuario.activo
            ? "etiqueta-activo"
            : "etiqueta-inactivo";

        const accionEstado = usuario.activo
            ? "Desactivar"
            : "Activar";

        return `
            <article class="usuario">
                <div class="usuario-info">
                    <div class="usuario-icono">U${usuario.id}</div>

                    <div class="usuario-datos">
                        <h3>${escaparHTML(usuario.nombre)}</h3>
                        <p>Identificador: #${usuario.id}</p>
                    </div>
                </div>

                <div class="usuario-acciones">
                    <span class="etiqueta ${claseEstado}">
                        ${estado}
                    </span>

                    <button
                        type="button"
                        class="boton-pequeno"
                        data-accion="estado"
                        data-id="${usuario.id}"
                    >
                        ${accionEstado}
                    </button>

                    <button
                        type="button"
                        class="boton-pequeno boton-eliminar"
                        data-accion="eliminar"
                        data-id="${usuario.id}"
                    >
                        Eliminar
                    </button>
                </div>
            </article>
        `;
    }).join("");
}

// ==========================================
// 7. AGREGAR USUARIOS
// ==========================================

formularioUsuario.addEventListener("submit", function(evento) {
    evento.preventDefault();
    const nombre = inputNombre.value.trim();
    const clave = inputClave.value.trim();
    if (nombre.length < 2 || clave.length < 4) {
        mostrarMensaje(
            "El nombre debe tener al menos 2 caracteres y la clave 4.",
            "error"
        );
        return;
    }
    const nombreExistente = usuarios.some(usuario =>
        usuario.nombre.toLowerCase() === nombre.toLowerCase()
    );
    if (nombreExistente) {
        mostrarMensaje("Ya existe un usuario con ese nombre.", "error");
        return;
    }
    const nuevoUsuario = new Usuario(
        siguienteId,
        nombre,
        clave,
        true
    );

    usuarios.push(nuevoUsuario);
    siguienteId++;

    formularioUsuario.reset();

    actualizarVista();
    mostrarMensaje(`Usuario "${nombre}" agregado correctamente.`, "exito");
});

// ==========================================
// 8. EVENTOS DE LOS BOTONES
// ==========================================

// Delegación de eventos: escuchamos los clics
// en el contenedor de usuarios.

contenedorUsuarios.addEventListener("click", function(evento) {
    const boton = evento.target.closest("button[data-accion]");

    if (!boton) {
        return;
    }

    const id = Number(boton.dataset.id);
    const accion = boton.dataset.accion;
    const usuario = usuarios.find(usuario => usuario.id === id);
    if (!usuario) {
        return;
    }
    if (accion === "eliminar") {
        const nombre = usuario.nombre;
        const indice = usuarios.findIndex(usuario => usuario.id === id);
        usuarios.splice(indice, 1);
        actualizarVista();
        mostrarMensaje(`Usuario "${nombre}" eliminado.`, "exito");
    }

    if (accion === "estado") {
        usuario.cambiarEstado();
        actualizarVista();
        const estado = usuario.activo ? "activado" : "desactivado";
        mostrarMensaje(
            `El usuario "${usuario.nombre}" fue ${estado}.`,
            "exito"
        );
    }
});

// ==========================================
// 9. BÚSQUEDA MEDIANTE EVENTO DE TECLADO
// ==========================================

inputBusqueda.addEventListener("input", function() {
    const busqueda = inputBusqueda.value.trim().toLowerCase();
    const usuariosFiltrados = usuarios.filter(usuario =>
        usuario.nombre.toLowerCase().includes(busqueda) ||
        String(usuario.id).includes(busqueda)
    );
    renderizarUsuarios(usuariosFiltrados);
});

// ==========================================
// 10. VALIDACIÓN DE ACCESO
// ==========================================

formularioAcceso.addEventListener("submit", function(evento) {
    evento.preventDefault();
    const claveIngresada = inputClavePrueba.value.trim();
    const usuarioEncontrado = usuarios.find(usuario =>
        usuario.clave === claveIngresada
    );
    if (!usuarioEncontrado) {
        resultadoAcceso.textContent = "Acceso denegado: clave incorrecta.";
        resultadoAcceso.className = "resultado-acceso denegado";
    } else if (usuarioEncontrado.validarAcceso(claveIngresada)) {
        resultadoAcceso.textContent =
            `Acceso autorizado. Bienvenido, ${usuarioEncontrado.nombre}.`;
        resultadoAcceso.className = "resultado-acceso autorizado";
    } else {
        resultadoAcceso.textContent =
            `Acceso denegado: el usuario ${usuarioEncontrado.nombre} está inactivo.`;
        resultadoAcceso.className = "resultado-acceso denegado";
    }
    formularioAcceso.reset();
});

// ==========================================
// 11. ACTUALIZACIÓN GENERAL DE LA INTERFAZ
// ==========================================

function actualizarVista() {
    renderizarUsuarios();
    actualizarResumen();
}

// ==========================================
// 12. INICIALIZACIÓN
// ==========================================

actualizarVista();