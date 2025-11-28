
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDR93B7fNvpNbdUeujPEqktSWMI_vn32eo",
  authDomain: "a3-dental-store.firebaseapp.com",
  projectId: "a3-dental-store",
  storageBucket: "a3-dental-store.firebasestorage.app",
  messagingSenderId: "492353005550",
  appId: "1:492353005550:web:2d65d0fca333e6dc6b50ff",
  measurementId: "G-NKR7QB34JD"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);