// Import the functions you need from the SDKs you need
const { initializeApp } = require("firebase/app");
// import { getAnalytics } from "firebase/analytics";
const { getFirestore } = require("firebase/firestore");
const { getAuth, GoogleAuthProvider } = require("firebase/auth");
const config = require("./");
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: config.FIREBASE_API_KEY,
  authDomain: "investor-lens.firebaseapp.com",
  projectId: "investor-lens",
  storageBucket: "investor-lens.firebasestorage.app",
  messagingSenderId: "859419224914",
  appId: "1:859419224914:web:ec31aa9c5ae0c0fa0fe88b",
  measurementId: "G-PTXV6VMLM7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
// export const analytics = getAnalytics(app);
const auth = getAuth(app);
module.exports = { provider, auth, db };