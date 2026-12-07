// Simulador: control de acceso con funciones y Arrays
// ARRAY: claves autorizadas
const clavesAutorizadas = [
    "Promo2026",
    "Acceso2026",
    "Invitado2026",
    "Admin2026",
    "Aprobamesileiste2026"
];
// 1. MANIPULACIÓN DE EXTREMOS
// Agregamos una clave al final
clavesAutorizadas.push("Temporal2026");
// Agregamos una clave prioritaria al principio
clavesAutorizadas.unshift("Principal2026");
// Eliminamos la última clave y guarda su valor
const claveEliminada = clavesAutorizadas.pop();
console.log(`Se ha eliminado el elemento: ${claveEliminada}`);
alert(`Se ha eliminado el elemento: ${claveEliminada}`);
// 2. ACTUALIZACIÓN POR ÍNDICE CON SPLICE
clavesAutorizadas.splice(2, 1, "NuevaClave2026");
// 3. FUNCIONES
// ENTRADA: pide información al usuario
const solicitarClave = (mensaje) => {
    return prompt(mensaje);
};
// PROCESAMIENTO: mira si la clave existe
function validarClave(claveIngresada, listaClaves) {return listaClaves.includes(claveIngresada);
}
// PROCESAMIENTO: calcula los intentos restantes
const calcularIntentosRestantes = (maximo, utilizados) => {
    return maximo - utilizados;
};
// SALIDA: muestra resultados
const mostrarResultado = function(mensaje) {
    console.log(mensaje);
    alert(mensaje);
};
// REPORTE: recorre y muestra todas las claves
function listarClaves(lista) {
    console.log("--- CLAVES AUTORIZADAS ---");
    for (const clave of lista) {
        console.log(`Clave: ${clave}`);
    }
    console.log(`Total de claves: ${lista.length}`);
}
// 4. VARIABLES DE CONTROL
const MAX_INTENTOS = 3;
let intentos = 0;
let acceso = false;
// 5. CICLO PRINCIPAL
while (intentos < MAX_INTENTOS && !acceso) {
    const ingreso = solicitarClave("Ingresá tu contraseña:");
    // Busca y valida
    acceso = validarClave(ingreso, clavesAutorizadas);
    if (acceso) {
        const posicion = clavesAutorizadas.indexOf(ingreso);
        mostrarResultado(`Acceso otorgado. Clave encontrada en el índice ${posicion}.`);
    } else {
        intentos++;
        const restantes = calcularIntentosRestantes(MAX_INTENTOS,intentos);
        if (restantes > 0) {
            mostrarResultado(`Clave incorrecta. Te quedan ${restantes} intentos.`);
        } else {
            mostrarResultado("Cuenta bloqueada por demasiados intentos.");
        }
    }
}
// 6. CHUSMA
listarClaves(clavesAutorizadas);
