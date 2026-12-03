// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAIS8vLE8DLLAj4Veto-usRptobQqlCPQo",
  authDomain: "eduexit.firebaseapp.com",
  projectId: "eduexit",
  storageBucket: "eduexit.firebasestorage.app",
  messagingSenderId: "180130631752",
  appId: "1:180130631752:web:8c52f0d222af3b2a2fc87d",
  measurementId: "G-3V6HLRPC59"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
