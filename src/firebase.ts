import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push, onValue, update, remove, child, get } from "firebase/database";

// Custom firebase config provided by the user
const firebaseConfig = {
  apiKey: "AIzaSyAMtP7EHhz8GWkcHaMnbSzqocxRq2HhzdE",
  authDomain: "admin-79e1b.firebaseapp.com",
  databaseURL: "https://admin-79e1b-default-rtdb.firebaseio.com",
  projectId: "admin-79e1b",
  storageBucket: "admin-79e1b.firebasestorage.app",
  messagingSenderId: "272913157795",
  appId: "1:272913157795:web:84feaa248796909c17f916"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);

// Helper functions for Realtime Database
export const dbRef = {
  outfits: () => ref(database, "outfits"),
  outfit: (id: string) => ref(database, `outfits/${id}`),
  orders: () => ref(database, "orders"),
  order: (id: string) => ref(database, `orders/${id}`),
  notifications: () => ref(database, "notifications"),
  notification: (id: string) => ref(database, `notifications/${id}`),
};

// Fallback Mock database in case Firebase has issues or is offline
export const getLocalStorageData = <T>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error("Local storage read error", e);
  }
  return defaultValue;
};

export const setLocalStorageData = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Local storage write error", e);
  }
};
