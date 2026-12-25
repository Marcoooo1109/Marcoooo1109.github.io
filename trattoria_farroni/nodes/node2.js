// Mostrar mis reservas
let reservas = JSON.parse(localStorage.getItem("reservas")) || [];
const container = document.getElementById("reservierungen");

function mostrarReservas() {
    container.innerHTML = "";

    // Si no hay reservas
    if (reservas.length === 0) {
        container.innerHTML = `
            <div class="keine-reservierungen">
                <span class="keine-logo">TRATTORIA FARRONI · DA 1789</span>
                <h2>Todavía no hay reservas</h2>
                <p>
                    Nos alegraría poder recibirle
                    pronto entre nosotros.
                </p>
                <a href="reservas.html">
                    RESERVAR MESA →
                </a>
            </div>
        `;
        return;
    }

    reservas.forEach(function(reserva, index) {

        // Crear tarjeta
        let tarjeta = document.createElement("div");
        tarjeta.classList.add("reservierung");

        tarjeta.innerHTML = `
            <div class="karten-kopf">
                <div>
                    <span class="karten-logo">TRATTORIA FARRONI</span>
                    <h2>Su reserva</h2>
                </div>
                <span class="reservierungsnummer">
                    Nº ${String(index + 1).padStart(3, "0")}
                </span>
            </div>

            <div class="karten-inhalt">
                <div>
                    <span>NOMBRE</span>
                    <p>${reserva.nombre}</p>
                </div>
                <div>
                    <span>FECHA</span>
                    <p>${reserva.fecha}</p>
                </div>
                <div>
                    <span>CORREO ELECTRÓNICO</span>
                    <p>${reserva.email}</p>
                </div>
                <div>
                    <span>HORA</span>
                    <p>${reserva.hora} h</p>
                </div>
                <div>
                    <span>TELÉFONO</span>
                    <p>${reserva.telefono || "No indicado"}</p>
                </div>
                <div>
                    <span>NÚMERO DE COMENSALES</span>
                    <p>${reserva.personas}</p>
                </div>
                <div class="karten-menu">
                    <span>MENÚ SELECCIONADO</span>
                    <p>${reserva.menu}</p>
                </div>
                <div class="karten-preis">
                    <span>PRECIO</span>
                    <p>${reserva.preis}</p>
                </div>
            </div>

            <div class="karten-fuss">
                <p class="reservierungsstatus">
                    ● Su reserva está pendiente de confirmación
                </p>
            </div>
        `;

        // BOTÓN ELIMINAR
        let buttonEliminar = document.createElement("button");
        buttonEliminar.textContent = "Eliminar reserva";

        buttonEliminar.addEventListener("click", function() {
            reservas.splice(index, 1);
            localStorage.setItem("reservas", JSON.stringify(reservas));
            mostrarReservas();
        });

        // BOTÓN MODIFICAR
        let buttonModificar = document.createElement("button");
        buttonModificar.textContent = "Modificar reserva";

        buttonModificar.addEventListener("click", function() {

            let formulario = document.createElement("form");
            formulario.classList.add("formular-bearbeiten");

            formulario.innerHTML = `
                <label>Nombre</label>
                <input type="text" name="nombre" required>

                <label>Correo electrónico</label>
                <input type="email" name="email" required>

                <label>Número de teléfono</label>
                <input type="tel" name="telefono" required>

                <label>Fecha</label>
                <input type="date" name="fecha" required>

                <label>Hora</label>
                <select name="hora" required>
                    <option>12:00</option>
                    <option>13:00</option>
                    <option>14:00</option>
                    <option>15:00</option>
                    <option>16:00</option>
                    <option>19:00</option>
                    <option>20:00</option>
                    <option>21:00</option>
                    <option>22:00</option>
                </select>

                <label>Número de personas</label>
                <input type="number" name="personas" min="1" max="20" required>

                <label>Seleccionar menú</label>
                <select name="menu" required>
                    <option value="Menù Degustazione" data-preis="185 € por persona">
                        Menù Degustazione
                    </option>
                    <option value="Menù à la Carte" data-preis="168 € por persona">
                        Menù à la Carte
                    </option>
                    <option value="Menù dello Chef" data-preis="245 € por persona">
                        Menù dello Chef
                    </option>
                </select>

                <button type="submit">Guardar cambios</button>
                <button type="button" class="abbrechen">Cancelar</button>
            `;

            // Rellenar el formulario con los datos anteriores
            formulario.elements.nombre.value = reserva.nombre;
            formulario.elements.email.value = reserva.email;
            formulario.elements.telefono.value = reserva.telefono || "";
            formulario.elements.fecha.value = reserva.fecha;
            formulario.elements.hora.value = reserva.hora;
            formulario.elements.personas.value = reserva.personas;
            formulario.elements.menu.value = reserva.menu;

            // Sustituir la tarjeta por el formulario
            tarjeta.replaceChildren(formulario);

            // GUARDAR CAMBIOS
            formulario.addEventListener("submit", async function(event) {
                event.preventDefault();

                console.log("Se ha pulsado Guardar cambios");

                reserva.nombre = formulario.elements.nombre.value;
                reserva.email = formulario.elements.email.value;
                reserva.telefono = formulario.elements.telefono.value;
                reserva.fecha = formulario.elements.fecha.value;
                reserva.hora = formulario.elements.hora.value;
                reserva.personas = formulario.elements.personas.value;
                reserva.menu = formulario.elements.menu.value;

                let menuElegido = formulario.elements.menu;
                reserva.preis = menuElegido.selectedOptions[0].dataset.preis;

                // Guardar en localStorage
                localStorage.setItem("reservas", JSON.stringify(reservas));

                // Enviar correo de modificación
                try {
                    console.log("Intentando enviar el correo...");
                    await enviarCorreoModificar(reserva);
                    console.log("Correo enviado correctamente");
                } catch (error) {
                    console.error("Error al enviar el correo:", error);
                    alert("La reserva se ha guardado, pero no se pudo enviar el correo.");
                }

                mostrarReservas();
            });

            // CANCELAR MODIFICACIÓN
            formulario.querySelector(".abbrechen").addEventListener("click", function() {
                mostrarReservas();
            });

        });

        // Crear contenedor de botones
        let botones = document.createElement("div");
        botones.classList.add("karten-botones");

        botones.appendChild(buttonModificar);
        botones.appendChild(buttonEliminar);
        tarjeta.appendChild(botones);

        container.appendChild(tarjeta);
    });
}

mostrarReservas();

// ENVIAR CORREO DE MODIFICACIÓN
async function enviarCorreoModificar(reserva) {
    await emailjs.send(
        "service_qw8v7lg",
        "template_m4smj6u",
        {
            nombre: reserva.nombre,
            email: reserva.email,
            telefono: reserva.telefono,
            fecha: reserva.fecha,
            hora: reserva.hora,
            personas: reserva.personas,
            menu: reserva.menu || "No seleccionado",
            preis: reserva.preis
        }
    );
}