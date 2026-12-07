// Simulador: control de acceso con reintentos
const CLAVE = "Promo2026";
let intentos = 0;
let acceso = false;

// BUCLE: repite hasta 3 intentos o hasta acertar
while (intentos < 3 && !acceso) {
  const ingreso = prompt("Ingresá la clave correcta:");

  // CONDICIONAL dentro del bucle
  if (ingreso === CLAVE) {
    if (intentos === 0){
        acceso = true;
        console.log("✅ Acceso otorgado");
    }else{
        acceso = true;
        console.log("✅ Acceso otorgado");
        alert(`En serio con ${3 - intentos} intentos restantes?, De verdad era tan dificil?`);
        alert("✅ Acceso otorgado");
    } 
  } else {
        intentos++;
        console.log(`❌ Clave incorrecta. Te quedan: ${3 - intentos} intentos.`);
        alert(`❌ Clave incorrecta. Te quedan: ${3 - intentos} intentos.`);
  }
}

// Resultado final coherente al terminar el bucle
if (!acceso) {
  console.log("🔒 Cuenta bloqueada por demasiados intentos, contacte a soporte si desea recuperar su cuenta.");
}
