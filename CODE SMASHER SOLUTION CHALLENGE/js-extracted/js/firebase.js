import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// 👇 ONLY replace values inside this object
const firebaseConfig = {
  apiKey: "AIzaSyCkX9hJvVmvILdybLVi3NEw2XTrpr-tSLQ",
  authDomain: "healthcare-d0355.firebaseapp.com",
  projectId: "healthcare-d0355",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };