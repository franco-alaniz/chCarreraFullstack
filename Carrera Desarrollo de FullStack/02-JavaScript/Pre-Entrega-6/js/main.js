
// Simulador: control de acceso con Funciones de Orden Superior

// 1. CLASE: define la estructura de cada usuario
class Usuario {
    constructor(id, nombre, clave, activo) {
        this.id = id;
        this.nombre = nombre;
        this.clave = clave;
        this.activo = activo;
    }

    // MÉTODO DE INSTANCIA: valida las credenciales
    validarAcceso(claveIngresada) {
        return this.activo && this.clave === claveIngresada;
    }
}

// 2. creamos los usuarios
const usuario1 = new Usuario(1, "Administrador", "Promo2026", true);
const usuario2 = new Usuario(2, "Acceso general", "Acceso2026", true);
const usuario3 = new Usuario(3, "Invitado", "Invitado2026", true);
const usuario4 = new Usuario(4, "Soporte", "Admin2026", true);
const usuario5 = new Usuario(5, "Personal", "Aprobamesileiste2026", false);

// 3. ARRAY DE OBJETOS
const usuarios = [
    usuario1,
    usuario2,
    usuario3,
    usuario4,
    usuario5
];

// 4. FUNCIONES

// ENTRADA: pide información
const solicitarDato = (mensaje) => {
    return prompt(mensaje);
};

// SALIDA: muestra información
const mostrarResultado = (mensaje) => {
    console.log(mensaje);
    alert(mensaje);
};

// 5. FUNCIONES DE ORDEN SUPERIOR

// BÚSQUEDA 1: encuentra un usuario por su ID
function buscarUsuarioPorId(id) {
    return usuarios.find(usuario => usuario.id === Number(id));
}

// BÚSQUEDA 2: obtiene todos los usuarios activos
function buscarUsuariosActivos() {
    return usuarios.filter(usuario => usuario.activo);
}

// BÚSQUEDA 3: comprueba si existe un usuario por nombre
function existeUsuario(nombre) {
    return usuarios.some(
        usuario => usuario.nombre.toLowerCase() === nombre.toLowerCase()
    );
}

// TRANSFORMACIÓN 1: genera un listado con los datos públicos
function generarListado() {
    return usuarios.map(usuario => ({
        id: usuario.id,
        nombre: usuario.nombre,
        estado: usuario.activo ? "Activo" : "Inactivo"
    }));
}

// TRANSFORMACIÓN 2: cuenta los usuarios activos
function contarUsuariosActivos() {
    return usuarios.reduce((total, usuario) => {
        return usuario.activo ? total + 1 : total;
    }, 0);
}

// RECORRIDO: muestra los usuarios con forEach
function listarUsuarios() {
    console.log("--- USUARIOS REGISTRADOS ---");

    usuarios.forEach(usuario => {
        console.log(`ID: ${usuario.id} | Nombre: ${usuario.nombre} | Estado: ${usuario.activo ? "Activo" : "Inactivo"}`);
    });
}

// 6. CONTROL ACCESO
const MAX_INTENTOS = 3;
let intentos = 0;
let acceso = false;
let usuarioActual = null;

while (intentos < MAX_INTENTOS && !acceso) {
    const ingreso = solicitarDato("Ingresá tu contraseña:");

    // find busca el usuario a partir de esa clave
    usuarioActual = usuarios.find(usuario => usuario.clave === ingreso);

    if (
        usuarioActual !== undefined &&
        usuarioActual.validarAcceso(ingreso)
    ) {
        acceso = true;
        mostrarResultado(`Acceso otorgado. Bienvenido ${usuarioActual.nombre}.`);
    } else {
        intentos++;

        const restantes = MAX_INTENTOS - intentos;

        if (restantes > 0) {
            mostrarResultado(`Acceso denegado. Te quedan ${restantes} intentos.`);
        } else {
            mostrarResultado("Cuenta bloqueada por demasiados intentos.");
        }
    }
}

// 7. MENÚ PRINCIPAL DEL SIMULADOR
if (acceso) {
    let opcion = "";

    while (opcion !== "7") {
        opcion = solicitarDato(
            "MENÚ DE ADMINISTRACIÓN\n\n" +
            "1 - Buscar usuario por ID\n" +
            "2 - Mostrar usuarios activos\n" +
            "3 - Comprobar si existe un usuario\n" +
            "4 - Generar listado de usuarios\n" +
            "5 - Contar usuarios activos\n" +
            "6 - Mostrar todos los usuarios\n" +
            "7 - Salir"
        );

        switch (opcion) {

            case "1": {
                const id = solicitarDato("Ingresá el ID del usuario:");
                const usuario = buscarUsuarioPorId(id);
                if (usuario !== undefined) {
                    mostrarResultado(`Usuario encontrado: ${usuario.nombre}\nID: ${usuario.id}\nEstado: ${usuario.activo ? "Activo" : "Inactivo"}`);
                } else {
                    mostrarResultado("No se encontró ese usuario.");
                }
                break;
            }

            case "2": {
                const activos = buscarUsuariosActivos();
                console.log("--- USUARIOS ACTIVOS ---");
                activos.forEach(usuario => {
                    console.log(`${usuario.id} - ${usuario.nombre}`);
                });
                mostrarResultado(`Se encontraron ${activos.length} usuarios activos.`);
                break;
            }

            case "3": {
                const nombre = solicitarDato("Ingresá el nombre que buscas:");

                if (nombre !== null && existeUsuario(nombre)) {
                    mostrarResultado("El usuario existe en el sistema.");
                } else {
                    mostrarResultado("No existe un usuario con ese nombre.");
                }
                break;
            }

            case "4": {
                const listado = generarListado();
                console.log("--- LISTADO TRANSFORMADO ---");
                listado.forEach(usuario => {
                    console.log(`ID: ${usuario.id} | ${usuario.nombre} | ${usuario.estado}`);
                });
                mostrarResultado("Listado generado correctamente. Revisá la consola.");
                break;
            }

            case "5": {
                const totalActivos = contarUsuariosActivos();
                mostrarResultado(`Actualmente hay ${totalActivos} usuarios activos.`);
                break;
            }

            case "6": {
                listarUsuarios();
                mostrarResultado("Listado completo generado. Revisá la consola.");
                break;
            }

            case "7": {
                mostrarResultado("Sesión finalizada. ¡Hasta luego!");
                break;
            }

            default: {
                mostrarResultado("Opción incorrecta. Intentá nuevamente.");
            }
        }
    }
}
