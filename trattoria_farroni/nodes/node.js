// FECHA MÍNIMA PARA LAS RESERVAS

const fecha = document.getElementById("fecha");

if (fecha) {
    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    const fechaActual = `${anio}-${mes}-${dia}`;

    fecha.min = fechaActual;
}


// FORMULARIO DE RESERVAS

const formulario = document.getElementById("formular-reserva");

if (formulario) {
    formulario.addEventListener("submit", async function(e) {

        e.preventDefault();

        // RECOGER LOS DATOS DEL FORMULARIO

        let reserva = {
            nombre: document.getElementById("nombre").value,
            email: document.getElementById("email").value,
            telefono: document.getElementById("telefon").value,
            fecha: document.getElementById("fecha").value,
            hora: document.getElementById("hora").value,
            personas: document.getElementById("personas").value,
            menu: document.getElementById("menu").value,
            preis: document.getElementById("menu").selectedOptions[0].dataset.preis
        };


        // ENVIAR EL CORREO

        try {
            await enviarCorreoReserva(reserva);
            console.log("Correo enviado correctamente");
        } catch (error) {
            console.error("Error al enviar el correo:", error);
            alert("No se pudo enviar la reserva. Inténtalo de nuevo.");
            return;
        }


        // GUARDAR LA RESERVA EN LOCALSTORAGE

        let reservas = JSON.parse(localStorage.getItem("reservas")) || [];

        reservas.push(reserva);

        localStorage.setItem("reservas", JSON.stringify(reservas));


        // CONFIRMAR LA RESERVA

        alert("¡Su reserva se ha realizado correctamente!");

        formulario.reset();

    });
}


// SELECCIONAR AUTOMÁTICAMENTE EL MENÚ

document.addEventListener("DOMContentLoaded", function() {

    const parametros = new URLSearchParams(window.location.search);
    const menuElegido = parametros.get("menu");
    const selectorMenu = document.getElementById("menu");

    if (selectorMenu && menuElegido) {
        selectorMenu.value = menuElegido;
    }

});


// ENVIAR LA RESERVA POR CORREO

async function enviarCorreoReserva(reserva) {

    await emailjs.send(
        "service_qw8v7lg",
        "template_onc6sgh",
        {
            nombre: reserva.nombre,
            email: reserva.email,
            telefono: reserva.telefono,
            fecha: reserva.fecha,
            hora: reserva.hora,
            personas: reserva.personas,
            menu: reserva.menu || "Nicht ausgewählt",
            preis: reserva.preis
        }
    );

}