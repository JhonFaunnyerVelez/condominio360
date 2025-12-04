// scripts/create-admin-user.ts
// Script para crear el usuario administrador inicial
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCfKizo20jNYnJbPsNsmE3c9unMKKuQTGQ",
  authDomain: "core-cosolar.firebaseapp.com",
  projectId: "core-cosolar",
  storageBucket: "core-cosolar.firebasestorage.app",
  messagingSenderId: "17751133450",
  appId: "1:17751133450:web:a264bfdf03d39f15567ef3",
  measurementId: "G-06CHGCT0PD"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function createAdminUser() {
  const userId = "kiP0IAzMZOUNQu8BBNNrbIUG7fm1";
  
  const userData = {
    id: userId,
    email: "cto@cosolar.com.co",
    displayName: "CTO COSOLAR",
    firstName: "Jhon",
    lastName: "Vélez",
    photoURL: "",
    phone: "",
    position: "CTO",
    status: "active",
    role: "administrador",
    permissions: {
      canCreateQuotes: true,
      canEditQuotes: true,
      canDeleteQuotes: true,
      canManageUsers: true,
      canViewReports: true,
      canManageProjects: true,
    },
    organizationId: "cosolar",
    branch: "Medellín",
    department: "",
    isFirstLogin: false,
    passwordConfigured: true,
    mustChangePassword: false,
    createdAt: Timestamp.fromDate(new Date("2025-11-29T14:00:20-05:00")),
    createdBy: "system",
    updatedAt: Timestamp.fromDate(new Date("2025-11-29T14:00:20-05:00")),
    updatedBy: "system",
    lastLoginAt: Timestamp.now(),
  };

  try {
    await setDoc(doc(db, 'users', userId), userData);
    console.log('✅ Usuario administrador creado exitosamente');
    console.log('📧 Email:', userData.email);
    console.log('👤 Nombre:', userData.displayName);
    console.log('🔑 UID:', userId);
  } catch (error) {
    console.error('❌ Error al crear usuario:', error);
  }
}

createAdminUser();
