// Simulador: control de acceso con funciones
const CLAVE = "Promo2026";
const MAX_INTENTOS = 3;
// ENTRADA: pide información al usuario
const solicitarClave = (mensaje) => {
    return prompt(mensaje);
};
// PROCESAMIENTO: a ver si clave es correcta
function validarClave(claveIngresada, claveCorrecta) {
    return claveIngresada === claveCorrecta;
};
// PROCESAMIENTO: calcula cuantos intentos quedan
const calcularIntentosRestantes = (maximo, utilizados) => {
    return maximo - utilizados;
};
// SALIDA: resultado
const mostrarResultado = function(mensaje) {
    console.log(mensaje);
    alert(mensaje);
};
// Variables de control
let intentos = 0;
let acceso = false;
// Ciclo principal
while (intentos < MAX_INTENTOS && !acceso) {
    const ingreso = solicitarClave("Ingresá la contraseña:");
    // cheaqueamos la contraseña
    acceso = validarClave(ingreso, CLAVE);
    if (acceso) {
        mostrarResultado("Acceso otorgado. ¡Bienvenido!");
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
