// CONFIGURACIÓN DE FIREBASE (proyecto "trattoria-farroni")
// Usamos la versión "compat" del SDK, que es la que cargan los
// scripts firebase-app-compat.js / firebase-firestore-compat.js
// que ya están incluidos en reservas.html y misreservas.html.

const firebaseConfig = {
    apiKey: "AIzaSyCwF4fFO6YlMDyVoIb27FDSRCou1BiChK4",
    authDomain: "trattoria-farroni.firebaseapp.com",
    projectId: "trattoria-farroni",
    storageBucket: "trattoria-farroni.firebasestorage.app",
    messagingSenderId: "705946344032",
    appId: "1:705946344032:web:381b41d1767ead53fb8105"
};

firebase.initializeApp(firebaseConfig);

// Referencia a la base de datos que usan node.js y node2.js
const db = firebase.firestore();
