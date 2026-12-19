// Firebase Configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA2ktSLcvQT_heKftKiIt6hE9kIETm5z2U",
  authDomain: "dark-space-security.firebaseapp.com",
  projectId: "dark-space-security",
  storageBucket: "dark-space-security.firebasestorage.app",
  messagingSenderId: "505358207795",
  appId: "1:505358207795:web:caa18eebefecd9ec538c46"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };
