// MIS RESERVAS - ahora leídas desde FIRESTORE

const container = document.getElementById("reservierungen");

// MIGRACIÓN: pasar las reservas antiguas de localStorage a Firestore (solo la primera vez)

async function migrarLocalStorage() {
    let reservasLocales = JSON.parse(localStorage.getItem("reservas")) || [];

    if (reservasLocales.length === 0 || localStorage.getItem("reservasMigradas") === "si") {
        return;
    }

    for (let reserva of reservasLocales) {
        await db.collection("reservas").add({
            nombre: reserva.nombre || "",
            email: reserva.email || "",
            telefono: reserva.telefono || "",
            fecha: reserva.fecha || "",
            hora: reserva.hora || "",
            personas: parseInt(reserva.personas, 10) || 1,
            menu: reserva.menu || "",
            preis: reserva.preis || "",
            creado: new Date().toISOString()
        });
    }

    localStorage.removeItem("reservas");
    localStorage.setItem("reservasMigradas", "si");
}


// CARGAR LAS RESERVAS DESDE FIRESTORE

async function cargarReservas() {
    let snapshot;

    try {
        snapshot = await db.collection("reservas").orderBy("creado").get();
    } catch (error) {
        console.error("Error al leer las reservas:", error);
        container.innerHTML = `
            <div class="keine-reservierungen">
                <span class="keine-logo">TRATTORIA FARRONI · DA 1789</span>
                <h2>No se pudieron cargar las reservas</h2>
                <p>Compruebe su conexión e inténtelo de nuevo.</p>
            </div>
        `;
        return;
    }

    // docs() devuelve un array; guardamos los datos junto con el id del documento,
    // que necesitamos para modificar o eliminar cada reserva
    let reservas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    mostrarReservas(reservas);
}


// ACTUALIZAR EN TIEMPO REAL (opcional: si otro dispositivo crea una reserva, aparece sola)
// Si prefieres solo cargar una vez, borra estas dos líneas y usa solo cargarReservas()

db.collection("reservas").orderBy("creado").onSnapshot(snapshot => {
    let reservas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    mostrarReservas(reservas);
});


// MOSTRAR LAS RESERVAS

function mostrarReservas(reservas) {
    container.innerHTML = ""; // limpia el contenedor antes de mostrar las reservas

    if (reservas.length === 0) { // si no hay reservas, muestra un mensaje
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

        // ELIMINAR RESERVA (ahora borra el documento en Firestore)

        let buttonEliminar = document.createElement("button");
        buttonEliminar.textContent = "Eliminar reserva";
        buttonEliminar.addEventListener("click", async function() {
            try {
                await db.collection("reservas").doc(reserva.id).delete();
            } catch (error) {
                console.error("Error al eliminar:", error);
                alert("No se pudo eliminar la reserva.");
            }
        });

        // MODIFICAR RESERVA (ahora actualiza el documento en Firestore)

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
                    <option value="Menú degustación" data-preis="185 € por persona">
                        Menù Degustazione
                    </option>
                    <option value="Menú a la carta" data-preis="168 € por persona">
                        Menù à la Carte
                    </option>
                    <option value="Menú del chef" data-preis="245 € por persona">
                        Menù dello Chef
                    </option>
                </select>
                <button type="submit">Guardar cambios</button>
                <button type="button" class="abbrechen">Cancelar</button>
            `;
            formulario.elements.nombre.value = reserva.nombre;
            formulario.elements.email.value = reserva.email;
            formulario.elements.telefono.value = reserva.telefono || "";
            formulario.elements.fecha.value = reserva.fecha;
            formulario.elements.hora.value = reserva.hora;
            formulario.elements.personas.value = reserva.personas;
            formulario.elements.menu.value = reserva.menu;
            tarjeta.replaceChildren(formulario);

            formulario.addEventListener("submit", async function(event) {
                event.preventDefault();

                // OJO: "personas" debe seguir siendo un número (int)
                let datosActualizados = {
                    nombre: formulario.elements.nombre.value,
                    email: formulario.elements.email.value,
                    telefono: formulario.elements.telefono.value,
                    fecha: formulario.elements.fecha.value,
                    hora: formulario.elements.hora.value,
                    personas: parseInt(formulario.elements.personas.value, 10),
                    menu: formulario.elements.menu.value,
                    preis: formulario.elements.menu.selectedOptions[0].dataset.preis
                };

                try {
                    await db.collection("reservas").doc(reserva.id).update(datosActualizados);
                } catch (error) {
                    console.error("Error al actualizar:", error);
                    alert("No se pudo actualizar la reserva.");
                }
            });

            formulario.querySelector(".abbrechen").addEventListener("click", function() {
                cargarReservas();
            });
        });

        let botones = document.createElement("div");
        botones.classList.add("karten-botones");

        botones.appendChild(buttonModificar);
        botones.appendChild(buttonEliminar);
        tarjeta.appendChild(botones);

        container.appendChild(tarjeta);
    });
}


// ARRANQUE: migrar localStorage (si hace falta).
// La pantalla se pinta con onSnapshot (arriba), que se dispara solo
// en cuanto hay datos, incluidos los migrados.

migrarLocalStorage();
