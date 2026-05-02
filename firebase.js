import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCiBJY6FM3mRaPS1tePbP8SljukbDtmrIg",
  authDomain: "adv102activity-8a28c.firebaseapp.com",
  projectId: "adv102activity-8a28c",
  storageBucket: "adv102activity-8a28c.firebasestorage.app",
  messagingSenderId: "942587257402",
  appId: "1:942587257402:web:6bb78cc2c9fa72c5eecb03",
  measurementId: "G-KRD7CLRXQN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
