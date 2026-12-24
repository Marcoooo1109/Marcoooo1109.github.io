document.addEventListener("DOMContentLoaded", () => {

    const elementos = document.querySelectorAll(".revelar");

    // Si el navegador no lo soporta o se prefiere reducir
    // el movimiento, dejamos todo visible.
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const observer = new IntersectionObserver((entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {

                entry.target.classList.remove("pendiente");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -10% 0px"
    });

    elementos.forEach((elemento) => {

        elemento.classList.add("pendiente");

        observer.observe(elemento);

    });

});

document.querySelectorAll(".idioma-menu a").forEach((enlace) => {

    enlace.addEventListener("click", (evento) => {

        evento.preventDefault();

        const idioma = enlace.dataset.lang;

        Weglot.switchTo(idioma);

        enlace.blur();
    });

});
document.addEventListener("DOMContentLoaded", function () {

    const categorias = document.querySelectorAll(".categoria");
    const gruposPlatos = document.querySelectorAll(".platos-carta");

    categorias.forEach(function (boton) {

        boton.addEventListener("click", function () {

            const idCategoria = boton.dataset.categoria;
            const grupoSeleccionado = document.getElementById(idCategoria);

            const estabaAbierto =
                grupoSeleccionado.classList.contains("visible");

            gruposPlatos.forEach(function (grupo) {
                grupo.classList.remove("visible");
            });

            categorias.forEach(function (categoria) {
                categoria.classList.remove("activa");
            });

            if (!estabaAbierto) {
                grupoSeleccionado.classList.add("visible");
                boton.classList.add("activa");
            }

        });

    });

});