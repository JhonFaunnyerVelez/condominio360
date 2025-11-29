// Script simple para agregar perfil de Firestore a un usuario existente
// Ejecutar con: npx tsx scripts/add-user-profile-simple.ts

import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// ⚠️ CONFIGURA ESTOS VALORES DIRECTAMENTE AQUÍ
const firebaseConfig = {
  apiKey: "AIzaSy...", // Reemplaza con tu API Key
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};

// ⚠️ CONFIGURA LOS DATOS DEL USUARIO AQUÍ
const USER_CONFIG = {
  email: 'cto@cosolar.com.co',
  password: 'TU_CONTRASEÑA_AQUI', // ⚠️ CAMBIA ESTO
  displayName: 'CTO COSOLAR',
  organizationId: 'cosolar', // ⚠️ Verifica este ID
  role: 'admin' as const // admin, manager, sales, viewer
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function addUserProfile() {
  try {
    console.log('🔄 Autenticando usuario...');
    console.log('📧 Email:', USER_CONFIG.email);
    
    // Autenticar para obtener el UID
    const userCredential = await signInWithEmailAndPassword(
      auth, 
      USER_CONFIG.email, 
      USER_CONFIG.password
    );
    const user = userCredential.user;
    
    console.log('✅ Usuario autenticado');
    console.log('🆔 UID:', user.uid);

    // Crear/actualizar documento en Firestore
    console.log('');
    console.log('🔄 Creando perfil en Firestore...');
    console.log('📍 Ruta: users/' + user.uid);
    
    await setDoc(doc(db, 'users', user.uid), {
      email: USER_CONFIG.email,
      displayName: USER_CONFIG.displayName,
      organizationId: USER_CONFIG.organizationId,
      role: USER_CONFIG.role,
      createdAt: new Date(),
      updatedAt: new Date(),
    }, { merge: true });

    console.log('✅ Perfil creado/actualizado en Firestore');
    console.log('');
    console.log('🎉 ¡ÉXITO! Perfil agregado correctamente');
    console.log('');
    console.log('📝 Detalles del perfil:');
    console.log('   - Email:', USER_CONFIG.email);
    console.log('   - UID:', user.uid);
    console.log('   - Nombre:', USER_CONFIG.displayName);
    console.log('   - Organización:', USER_CONFIG.organizationId);
    console.log('   - Rol:', USER_CONFIG.role);
    console.log('');
    console.log('✅ Ya puedes iniciar sesión en la aplicación');

  } catch (error: any) {
    console.error('');
    console.error('❌ ERROR:', error.message);
    console.error('');
    
    if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
      console.error('💡 La contraseña es incorrecta');
      console.error('   Verifica USER_CONFIG.password en el script');
    } else if (error.code === 'auth/user-not-found') {
      console.error('💡 El usuario no existe en Firebase Auth');
      console.error('   Primero debes crear el usuario en Firebase Console');
    } else if (error.code === 'auth/invalid-api-key') {
      console.error('💡 La configuración de Firebase es incorrecta');
      console.error('   Verifica firebaseConfig en el script');
    } else {
      console.error('💡 Verifica que:');
      console.error('   1. La configuración de Firebase sea correcta');
      console.error('   2. El email y contraseña sean correctos');
      console.error('   3. Tengas permisos de escritura en Firestore');
    }
  }

  process.exit(0);
}

// Ejecutar
addUserProfile();
