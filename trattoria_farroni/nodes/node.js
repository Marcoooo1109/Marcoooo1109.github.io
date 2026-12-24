// FECHA MÍNIMA PARA LAS RESERVAS

const fecha = document.getElementById("fecha"); //busca la fecha en mi ordenador

const hoy = new Date();

const anio = hoy.getFullYear(); //busca el año
const mes = String(hoy.getMonth() + 1).padStart(2, "0"); //el mes+1 (si tiene una cifra le pone un cero delante)
const dia = String(hoy.getDate()).padStart(2, "0");//lo mismo con el dia

const fechaActual = `${anio}-${mes}-${dia}`;//deduce la fecha exacta

fecha.min = fechaActual;//y la impone como dia minimo





const formulario = document.getElementById("formular-reserva"); //busca el id de formular reserva y guarda los elementos del formulario para siempre

formulario.addEventListener("submit", function(e) { //detecta un evento, submit=que el formulario se ha enviado, ejecuta la funcion dentro de {} 

    e.preventDefault();//previene que se recargue la pagina al enviar el formulario
    let reserva = { //crea algo con elementos del formulario, value es para evaluar que el valor está
        nombre: document.getElementById("nombre").value,
        email: document.getElementById("email").value,
        telefono: document.getElementById("telefon").value,
        fecha: document.getElementById("fecha").value,
        hora: document.getElementById("hora").value,
        personas: document.getElementById("personas").value,
        menu: document.getElementById("menu").value,
        preis: document.getElementById("menu").selectedOptions[0].dataset.preis, //selected options 0 holt die gewollte opzion der Person
                                                                                 //dataset.preis gets das preis des Menü
    };
    //para guardar los datos se necesita un localstorage 
    let reservas = JSON.parse(localStorage.getItem("reservas")) || []; //Json parse es tipo una lista con el texto del formulario
                                                                       //local storage guarda los datos
                                                                       //get item mira si no hay ya reservas guardadas
                                                                       //si no hay, crea una lista vacia: || []
    reservas.push(reserva);                                            //añade la reserva nueva a la lista
    localStorage.setItem("reservas", JSON.stringify(reservas));        //el local storage set item guarda la lista en chrome
    alert("¡Su reserva se ha realizado correctamente!");
    formulario.reset();           //json stringify este convierte el array en texto para chromito de mierda


});
document.addEventListener("DOMContentLoaded", function () {
    const parametros = new URLSearchParams(window.location.search);
    const menuElegido = parametros.get("menu");
    const selectorMenu = document.getElementById("menu");

    if (selectorMenu && menuElegido) {
        selectorMenu.value = menuElegido;
    }
});