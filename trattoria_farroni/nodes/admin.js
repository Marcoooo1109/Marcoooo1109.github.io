// PANEL DE ADMINISTRACIÓN DE RESERVAS
// Página: admin.html
// Autenticación real con Firebase Auth: la contraseña ya NO está en el código.
// Se valida en los servidores de Google con el email y la clave de tu usuario.

const loginPantalla = document.getElementById("admin-login");
const panel = document.getElementById("admin-panel");
const lista = document.getElementById("admin-lista");
const filtro = document.getElementById("admin-filtro");

let todasLasReservas = [];

//

// LOGIN: iniciar sesión con Firebase Authentication

document.getElementById("admin-form").addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("admin-email").value.trim();
    let clave = document.getElementById("admin-clave").value;

    firebase.auth().signInWithEmailAndPassword(email, clave)
        .then(function(credencial) {
            // El onAuthStateChanged de abajo detecta la sesión y muestra el panel
        })
        .catch(function(error) {
            console.error("Error de autenticación:", error);
            if (error.code === "auth/invalid-credential" || error.code === "auth/wrong-password" || error.code === "auth/user-not-found") {
                alert("Email o contraseña incorrectos.");
            } else {
                alert("No se pudo iniciar sesión: " + error.message);
            }
        });
});


// CERRAR SESIÓN

const botonSalir = document.getElementById("admin-logout");
if (botonSalir) {
    botonSalir.addEventListener("click", function() {
        firebase.auth().signOut();
    });
}


// CONTROL DE SESIÓN: mostrar panel u ocultarlo según el estado

firebase.auth().onAuthStateChanged(function(usuario) {
    if (usuario) {
        loginPantalla.style.display = "none";
        panel.style.display = "block";
        cargarReservas();
    } else {
        loginPantalla.style.display = "flex";
        panel.style.display = "none";
        lista.innerHTML = "";
    }
});


// CARGAR TODAS LAS RESERVAS (en tiempo real)

function cargarReservas() {
    db.collection("reservas").orderBy("creado", "desc").onSnapshot(snapshot => {
        todasLasReservas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        pintarReservas();
    }, error => {
        console.error("Error al leer las reservas:", error);
        alert("No se pudieron cargar las reservas.");
    });
}


// FILTRO DE BÚSQUEDA (por código, nombre, email o teléfono)

if (filtro) {
    filtro.addEventListener("input", function() {
        pintarReservas();
    });
}


function pintarReservas() {
    let texto = (filtro ? filtro.value : "").trim().toUpperCase();
    lista.innerHTML = "";

    let reservas = todasLasReservas.filter(r => {
        if (texto === "") return true;
        return [r.codigo, r.nombre, r.email, r.telefono]
            .some(campo => (campo || "").toUpperCase().includes(texto));
    });

    if (reservas.length === 0) {
        lista.innerHTML = "<p class='admin-vacio'>No hay reservas que coincidan.</p>";
        return;
    }

    reservas.forEach(reserva => {
        let tarjeta = document.createElement("div");
        tarjeta.classList.add("reservierung");
        tarjeta.innerHTML = `
            <div class="karten-kopf">
                <div>
                    <span class="karten-logo">TRATTORIA FARRONI</span>
                    <h2>${reserva.nombre}</h2>
                </div>
                <span class="reservierungsnummer">
                    ${reserva.codigo || "sin código"}
                </span>
            </div>
            <div class="karten-inhalt">
                <div>
                    <span>FECHA</span>
                    <p>${reserva.fecha} · ${reserva.hora} h</p>
                </div>
                <div>
                    <span>CORREO ELECTRÓNICO</span>
                    <p>${reserva.email}</p>
                </div>
                <div>
                    <span>TELÉFONO</span>
                    <p>${reserva.telefono || "No indicado"}</p>
                </div>
                <div>
                    <span>COMENSALES</span>
                    <p>${reserva.personas}</p>
                </div>
                <div class="karten-menu">
                    <span>MENÚ</span>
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
                        ? "● CONFIRMADA"
                        : "● Pendiente de confirmación"}
                </p>
            </div>
        `;

        let botones = document.createElement("div");
        botones.classList.add("karten-botones");

        let buttonConfirmar = document.createElement("button");
        buttonConfirmar.textContent = reserva.estado === "confirmada"
            ? "Marcar como pendiente"
            : "Confirmar reserva";
        buttonConfirmar.addEventListener("click", async function() {
            try {
                let nuevoEstado = reserva.estado === "confirmada" ? "pendiente" : "confirmada";
                await db.collection("reservas").doc(reserva.id).update({ estado: nuevoEstado });
            } catch (error) {
                console.error("Error al actualizar:", error);
                alert("No se pudo actualizar la reserva.");
            }
        });

        let buttonEliminar = document.createElement("button");
        buttonEliminar.textContent = "Eliminar reserva";
        buttonEliminar.addEventListener("click", async function() {
            if (!confirm("¿Seguro que quiere eliminar esta reserva?")) return;
            try {
                await db.collection("reservas").doc(reserva.id).delete();
            } catch (error) {
                console.error("Error al eliminar:", error);
                alert("No se pudo eliminar la reserva.");
            }
        });

        botones.appendChild(buttonConfirmar);
        botones.appendChild(buttonEliminar);
        tarjeta.appendChild(botones);

        lista.appendChild(tarjeta);
    });
}
