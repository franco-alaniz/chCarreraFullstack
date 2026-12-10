
// Simulador: control de acceso con Clases, Objetos y Arrays

// 1. CLASE: define la estructura de cada usuario
// sigo pensando que hasta aqui es muy similar a JAVA
class Usuario {
    constructor(id, nombre, clave, activo) {
        this.id = id;
        this.nombre = nombre;
        this.clave = clave;
        this.activo = activo;
    }
    // MÉTODO DE INSTANCIA: comprueba si el acceso está permitido
    validarAcceso(claveIngresada) {
        return this.activo && this.clave === claveIngresada;
    }
}
// 2. crear usuarios con la clase Usuario
const usuario1 = new Usuario(1, "Administrador", "Promo2026", true);
const usuario2 = new Usuario(2, "Acceso general", "Acceso2026", true);
const usuario3 = new Usuario(3, "Invitado", "Invitado2026", true);
const usuario4 = new Usuario(4, "Soporte", "Admin2026", true);
const usuario5 = new Usuario(5, "Personal", "Aprobamesileiste2026", true);

// 3.  almacenar instancias 
const usuarios = [usuario1, usuario2, usuario3, usuario4, usuario5];

// 4. MANIPULACIÓN DEL ARRAY
// Agregamos un usuario al final
const usuarioTemporal = new Usuario(6, "Temporal", "Temporal2026", true);
usuarios.push(usuarioTemporal);

// Agregamos un usuario al principio
const usuarioPrincipal = new Usuario(7, "Principal", "Principal2026", true);
usuarios.unshift(usuarioPrincipal);

// Eliminamos el último usuario y guardamos el objeto eliminado
const usuarioEliminado = usuarios.pop();

console.log(`Usuario eliminado: ${usuarioEliminado.nombre}`);
alert(`Se eliminó el usuario: ${usuarioEliminado.nombre}`);

// Reemplazamos el usuario ubicado en el índice 2
const usuarioNuevo = new Usuario(8, "Nuevo invitado", "NuevaClave2026", true);
usuarios.splice(2, 1, usuarioNuevo);

// 5. FUNCIONES DEL SIMULADOR
// ENTRADA: solicita la "clave"
const solicitarClave = (mensaje) => {
    return prompt(mensaje);
};
// PROCESAMIENTO: busca un usuario por su clave
function buscarUsuario(claveIngresada, listaUsuarios) {
    for (const usuario of listaUsuarios) {
        if (usuario.clave === claveIngresada) {
            return usuario;
        }
    }
    return null;
}
// PROCESAMIENTO: calcula los intentos restantes
const calcularIntentosRestantes = (maximo, utilizados) => {
    return maximo - utilizados;
};
// SALIDA: muestra el resultado
const mostrarResultado = function(mensaje) {
    console.log(mensaje);
    alert(mensaje);
};
// Recorre el arreglo y muestra 
function listarUsuarios(listaUsuarios) {
    console.log("--- USUARIOS REGISTRADOS ---");
    for (const usuario of listaUsuarios) {
        console.log(`ID: ${usuario.id} | Nombre: ${usuario.nombre} | Activo: ${usuario.activo}`);
    }
    console.log(`Total de usuarios: ${listaUsuarios.length}`);
}
// 6. VARIABLES DE CONTROL
const MAX_INTENTOS = 3;
let intentos = 0;
let acceso = false;
// 7. CICLO PRINCIPAL DEL SIMULADOR
while (intentos < MAX_INTENTOS && !acceso) {
    const ingreso = solicitarClave("Ingresá tu contraseña:");
    // quienes son?
    const usuarioEncontrado = buscarUsuario(ingreso, usuarios);
    // comprobar si esta dentro del arreglo
    if (usuarioEncontrado !== null && usuarios.includes(usuarioEncontrado)) {
        // Comprobamos el acceso mediante el método de instancia
        acceso = usuarioEncontrado.validarAcceso(ingreso);
        if (acceso) {
            const posicion = usuarios.indexOf(usuarioEncontrado);
            mostrarResultado(`Acceso otorgado. Bienvenido ${usuarioEncontrado.nombre}. Índice: ${posicion}.`);
        }
    }
    if (!acceso) {
        intentos++;
         const restantes = calcularIntentosRestantes(MAX_INTENTOS, intentos);
        if (restantes > 0) {
            mostrarResultado(`Clave incorrecta. Te quedan ${restantes} intentos.`);
        } else {
            mostrarResultado("Cuenta bloqueada por demasiados intentos.");
        }
    }
}
// 8. chusmeando
listarUsuarios(usuarios);
