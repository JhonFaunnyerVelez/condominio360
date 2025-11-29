# 🔧 Solución: Usuario no encontrado en la base de datos

## 🔴 Problema

El error `"Usuario no encontrado en la base de datos"` ocurre cuando:
- ✅ El usuario EXISTE en Firebase Authentication
- ❌ El usuario NO TIENE documento en Firestore (colección `users`)

## 📝 Solución Rápida

### Opción 1: Crear documento manualmente en Firebase Console

1. **Obtener el UID del usuario:**
   - Ir a Firebase Console > Authentication
   - Copiar el **UID** del usuario (ej: `Xj8kL2mN9pQ4rS5t`)

2. **Crear documento en Firestore:**
   - Ir a Firebase Console > Firestore Database
   - Ir a la colección `users` (créala si no existe)
   - Click en "Add document"
   - **Document ID**: Pegar el UID copiado
   - **Campos** (copiar y pegar en modo JSON):

```json
{
  "organizationId": "cosolar_001",
  "role": "admin",
  "email": "TU_EMAIL_AQUI@cosolar.com",
  "displayName": "Tu Nombre",
  "createdAt": "2024-11-27T21:30:00Z",
  "updatedAt": "2024-11-27T21:30:00Z"
}
```

3. **Recargar la aplicación** y hacer login nuevamente

---

### Opción 2: Crear usuario completo desde cero

Si quieres crear un usuario de prueba nuevo:

#### 1. Firebase Authentication
```
Email: admin@cosolar.com
Password: Admin123456
```

#### 2. Copiar UID generado

#### 3. Firestore - Colección `users`
```json
{
  "organizationId": "cosolar_001",
  "role": "admin",
  "email": "admin@cosolar.com",
  "displayName": "Administrador COSOLAR"
}
```

---

### Opción 3: Script para crear perfil automáticamente (Avanzado)

Si tienes Firebase Admin SDK configurado, puedes usar este script:

```javascript
// createUserProfile.js
const admin = require('firebase-admin');

// Inicializar con tus credenciales
admin.initializeApp({
  credential: admin.credential.applicationDefault()
});

const db = admin.firestore();

// UID del usuario existente en Authentication
const uid = 'PEGAR_UID_AQUI';

async function createProfile() {
  await db.collection('users').doc(uid).set({
    organizationId: 'cosolar_001',
    role: 'admin',
    email: 'admin@cosolar.com',
    displayName: 'Administrador',
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp()
  });
  
  console.log('✅ Perfil creado');
}

createProfile();
```

---

## 🎯 Verificar que funcionó

Después de crear el documento:

1. Cerrar sesión en la app (si está logueado)
2. Recargar la página
3. Iniciar sesión nuevamente
4. El error debe desaparecer

---

## 🔍 Cómo obtener el UID del usuario actual

Si ya estás logueado pero ves el error, puedes ver el UID en la consola del navegador:

1. Abrir DevTools (F12)
2. Ir a la pestaña "Application" > "Local Storage"
3. Buscar las claves de Firebase
4. O agregar temporalmente este código en `AuthContext.tsx`:

```typescript
// En onAuthStateChanged, después de la línea 46
console.log('🔑 UID del usuario:', firebaseUser.uid);
```

---

## 💡 Mejora Futura: Auto-crear perfil

Para evitar este problema en el futuro, puedes modificar `AuthContext.tsx` para crear el perfil automáticamente si no existe:

```typescript
// En AuthContext.tsx, línea 48
try {
  const userProfile = await getUserProfile(firebaseUser.uid);
  // ... resto del código
} catch (error) {
  // Si no existe el perfil, crearlo automáticamente
  console.warn('Perfil no encontrado, creando uno nuevo...');
  
  await setDoc(doc(db, 'users', firebaseUser.uid), {
    organizationId: 'cosolar_001', // Cambiar según tu lógica
    role: 'user',
    email: firebaseUser.email,
    displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
  
  // Intentar cargar nuevamente
  const userProfile = await getUserProfile(firebaseUser.uid);
  // ... continuar con el código
}
```

---

## 📋 Checklist de Verificación

- [ ] El usuario existe en Firebase Authentication
- [ ] La colección `users` existe en Firestore
- [ ] El documento en `users/{uid}` existe
- [ ] El documento tiene los campos: `organizationId`, `role`, `email`
- [ ] El UID del documento coincide con el UID de Authentication

---

**¿Necesitas ayuda para crear el documento? Comparte el UID del usuario y te ayudo.**
