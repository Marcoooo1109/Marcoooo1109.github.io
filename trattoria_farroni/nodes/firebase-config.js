import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwF4fFO6YlMDyVoIb27FDSRCou1BiChK4",
  authDomain: "trattoria-farronifirebaseapp.com",
  projectId: "trattoria-farroni",
  storageBucket: "trattoria-farroni.appspot.com",
  messagingSenderId: "705946344032",
  appId: "1:705946344032:web:381b41d1767ead53fb8105"
};

export const db = getFirestore(initializeApp(firebaseConfig));