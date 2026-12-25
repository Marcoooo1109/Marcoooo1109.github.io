// BUSCADOR DE RESERVAS POR CÓDIGO (por ejemplo: 482QKZ)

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
            codigo: generarCodigo(),
            creado: new Date().toISOString()
        });
    }

    localStorage.removeItem("reservas");
    localStorage.setItem("reservasMigradas", "si");
}


// GENERAR UN CÓDIGO RANDOM: 3 NÚMEROS + 3 LETRAS

function generarCodigo() {
    const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    let codigo = "";

    for (let i = 0; i < 3; i++) {
        codigo += Math.floor(Math.random() * 10);
    }
    for (let i = 0; i < 3; i++) {
        codigo += letras[Math.floor(Math.random() * letras.length)];
    }

    return codigo;
}


// BUSCAR UNA RESERVA POR SU CÓDIGO

async function buscarReservaPorCodigo(codigo) {
    codigo = codigo.trim().toUpperCase();

    if (codigo === "") {
        return [];
    }

    let snapshot = await db.collection("reservas").where("codigo", "==", codigo).get();

    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}


// MOSTRAR UNA RESERVA EN FORMA DE TARJETA

function mostrarReserva(reserva) {
    container.innerHTML = `
        <div class="reservierung">
            <div class="karten-kopf">
                <div>
                    <span class="karten-logo">TRATTORIA FARRONI</span>
                    <h2>Su reserva</h2>
                </div>
                <span class="reservierungsnummer">
                    CÓDIGO: ${reserva.codigo || "—"}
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
                    ${reserva.estado === "confirmada"
                        ? "● Su reserva está CONFIRMADA"
                        : "● Su reserva está pendiente de confirmación"}
                </p>
            </div>
        </div>
    `;
}


// PANTALLA DE BÚSQUEDA

function mostrarBuscador() {
    container.innerHTML = `
        <div class="keine-reservierungen">
            <span class="keine-logo">TRATTORIA FARRONI · DA 1789</span>
            <h2>Consultar su reserva</h2>
            <p>Introduzca el código que recibió al reservar (ejemplo: 482QKZ)</p>
            <form id="buscador-codigo">
                <input type="text" id="codigo" maxlength="6" placeholder="Código de reserva" required>
                <button type="submit">BUSCAR →</button>
            </form>
            <a href="reservas.html">
                RESERVAR MESA →
            </a>
        </div>
    `;

    document.getElementById("buscador-codigo").addEventListener("submit", async function(e) {
        e.preventDefault();

        let codigo = document.getElementById("codigo").value;

        try {
            let encontradas = await buscarReservaPorCodigo(codigo);

            if (encontradas.length === 0) {
                alert("No se encontró ninguna reserva con ese código.");
                return;
            }

            mostrarReserva(encontradas[0]);
        } catch (error) {
            console.error("Error al buscar:", error);
            alert("No se pudo buscar la reserva. Compruebe su conexión.");
        }
    });
}


// ARRANQUE: migrar localStorage (si hace falta) y mostrar el buscador

migrarLocalStorage().then(mostrarBuscador);
