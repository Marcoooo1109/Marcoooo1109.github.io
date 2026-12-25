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


// GENERAR UN CÓDIGO RANDOM PARA CADA RESERVA: 3 NÚMEROS + 3 LETRAS (ejemplo: 482QKZ)

function generarCodigo() {
    const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // sin I ni O para no confundir con 1 y 0
    let codigo = "";

    for (let i = 0; i < 3; i++) {
        codigo += Math.floor(Math.random() * 10);
    }
    for (let i = 0; i < 3; i++) {
        codigo += letras[Math.floor(Math.random() * letras.length)];
    }

    return codigo;
}


// FORMULARIO DE RESERVAS

const formulario = document.getElementById("formular-reserva");

if (formulario) {
    formulario.addEventListener("submit", async function(e) {

        e.preventDefault();

        // RECOGER LOS DATOS DEL FORMULARIO
        // OJO: "personas" debe ser un NÚMERO (int), las reglas de Firestore lo exigen

        let codigo = generarCodigo();

        let reserva = {
            nombre: document.getElementById("nombre").value.trim(),
            email: document.getElementById("email").value.trim(),
            telefono: document.getElementById("telefon").value.trim(),
            fecha: document.getElementById("fecha").value,
            hora: document.getElementById("hora").value,
            personas: parseInt(document.getElementById("personas").value, 10),
            menu: document.getElementById("menu").value,
            preis: document.getElementById("menu").selectedOptions[0].dataset.preis,
            codigo: codigo,                       // código para buscar la reserva
            creado: new Date().toISOString()      // campo obligatorio según las reglas
        };

        // GUARDAR LA RESERVA EN FIRESTORE

        try {
            await db.collection("reservas").add(reserva);
        } catch (error) {
            console.error("Error al guardar en Firestore:", error);
            alert("No se pudo guardar la reserva en la base de datos. Inténtelo de nuevo.");
            return;
        }


        // ENVIAR EL CORREO

        try {
            await enviarCorreoReserva(reserva);
            console.log("Correo enviado correctamente");
        } catch (error) {
            // La reserva YA está guardada; solo falló el aviso por correo
            console.error("Error al enviar el correo:", error);
            alert("Su reserva se ha guardado, pero no se pudo enviar el correo de confirmación.");
        }


        // CONFIRMAR LA RESERVA (mostrando el código al cliente)

        alert("¡Su reserva se ha realizado correctamente!\n\nSu código de reserva es: " + codigo + "\nGuárdelo para poder consultar su reserva.");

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
            menu: reserva.menu || "No seleccionado",
            preis: reserva.preis,
            codigo: reserva.codigo
        }
    );

}
