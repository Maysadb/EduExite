import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAIS8vLE8DLLAj4Veto-usRptobQqlCPQo...",
  authDomain: "eduexit.firebaseapp.com",
  projectId: "eduexit",
  storageBucket: "eduexit.firebasestorage.app",
  messagingSenderId: "180130631752",
  appId: "1:180130631752:web:8c52f0d222af3b2a2fc87c...",
  measurementId: "G-3V6HLRPC59"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
