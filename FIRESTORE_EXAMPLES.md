# 🔥 Ejemplos de Datos en Firestore

Este archivo contiene ejemplos de cómo estructurar los datos en Firestore para el sistema de autenticación multi-tenant.

## 📋 Colección: `users`

### Ejemplo 1: Usuario Administrador

**Document ID**: `abc123xyz` (Usar el UID de Firebase Authentication)

```json
{
  "organizationId": "cosolar_001",
  "role": "admin",
  "email": "admin@cosolar.com",
  "displayName": "Juan Pérez",
  "photoURL": "https://example.com/photo.jpg",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

### Ejemplo 2: Usuario Regular

**Document ID**: `def456uvw`

```json
{
  "organizationId": "cosolar_001",
  "role": "user",
  "email": "usuario@cosolar.com",
  "displayName": "María González",
  "createdAt": "2024-01-16T09:00:00Z",
  "updatedAt": "2024-01-16T09:00:00Z"
}
```

### Ejemplo 3: Usuario Visor (Solo Lectura)

**Document ID**: `ghi789rst`

```json
{
  "organizationId": "cosolar_001",
  "role": "viewer",
  "email": "visor@cosolar.com",
  "displayName": "Carlos López",
  "createdAt": "2024-01-17T14:20:00Z",
  "updatedAt": "2024-01-17T14:20:00Z"
}
```

## 📊 Colección: `leads`

### Ejemplo 1: Lead Nuevo

```json
{
  "organizationId": "cosolar_001",
  "name": "Pedro Martínez",
  "email": "pedro@example.com",
  "phone": "+34612345678",
  "company": "Construcciones ABC",
  "status": "new",
  "source": "website",
  "notes": "Interesado en instalación solar de 10kW",
  "estimatedValue": 15000,
  "createdAt": "2024-01-20T10:00:00Z",
  "updatedAt": "2024-01-20T10:00:00Z",
  "createdBy": "abc123xyz"
}
```

### Ejemplo 2: Lead en Proceso

```json
{
  "organizationId": "cosolar_001",
  "name": "Ana García",
  "email": "ana.garcia@example.com",
  "phone": "+34698765432",
  "company": "Hotel Sol y Mar",
  "status": "contacted",
  "source": "referral",
  "notes": "Necesita presupuesto urgente para instalación comercial",
  "estimatedValue": 45000,
  "lastContactDate": "2024-01-22T15:30:00Z",
  "nextFollowUp": "2024-01-25T10:00:00Z",
  "createdAt": "2024-01-18T11:20:00Z",
  "updatedAt": "2024-01-22T15:30:00Z",
  "createdBy": "abc123xyz",
  "assignedTo": "def456uvw"
}
```

## 🏢 Colección: `organizations`

### Ejemplo: Organización COSOLAR

**Document ID**: `cosolar_001`

```json
{
  "name": "COSOLAR Energía",
  "slug": "cosolar",
  "logo": "https://example.com/cosolar-logo.png",
  "email": "info@cosolar.com",
  "phone": "+34900123456",
  "website": "https://cosolar.com",
  "address": {
    "street": "Calle Solar 123",
    "city": "Madrid",
    "state": "Madrid",
    "postalCode": "28001",
    "country": "España"
  },
  "plan": "premium",
  "status": "active",
  "settings": {
    "currency": "EUR",
    "timezone": "Europe/Madrid",
    "language": "es"
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## 🔧 Script de Inicialización (Firebase Admin)

Si tienes acceso a Firebase Admin SDK, puedes usar este script para crear datos iniciales:

```javascript
// initData.js
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

async function createUserAndProfile() {
  try {
    // 1. Crear usuario en Authentication
    const userRecord = await auth.createUser({
      email: 'admin@cosolar.com',
      password: 'SecurePassword123!',
      displayName: 'Juan Pérez'
    });

    console.log('Usuario creado:', userRecord.uid);

    // 2. Crear perfil en Firestore
    await db.collection('users').doc(userRecord.uid).set({
      organizationId: 'cosolar_001',
      role: 'admin',
      email: 'admin@cosolar.com',
      displayName: 'Juan Pérez',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log('Perfil creado en Firestore');

    // 3. Crear organización
    await db.collection('organizations').doc('cosolar_001').set({
      name: 'COSOLAR Energía',
      slug: 'cosolar',
      email: 'info@cosolar.com',
      plan: 'premium',
      status: 'active',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log('Organización creada');
    console.log('✅ Inicialización completa');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

createUserAndProfile();
```

## 🧪 Datos de Prueba (Manual)

### Pasos para crear un usuario de prueba manualmente:

1. **Crear usuario en Firebase Authentication:**
   - Ir a Firebase Console > Authentication
   - Clic en "Add user"
   - Email: `test@cosolar.com`
   - Password: `Test123456`
   - Copiar el UID generado (ej: `Xj8kL2mN9pQ4rS5t`)

2. **Crear perfil en Firestore:**
   - Ir a Firebase Console > Firestore Database
   - Crear colección `users` (si no existe)
   - Crear documento con el UID copiado
   - Agregar campos:
     ```
     organizationId: "cosolar_001"
     role: "admin"
     email: "test@cosolar.com"
     displayName: "Usuario de Prueba"
     ```

3. **Probar login:**
   - Acceder a la aplicación
   - Iniciar sesión con `test@cosolar.com` / `Test123456`

## 🔒 Firestore Security Rules (Recomendadas)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Función auxiliar para obtener el organizationId del usuario
    function getUserOrg() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.organizationId;
    }
    
    // Usuarios: Solo pueden leer su propio documento
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false; // Solo admins pueden modificar
    }
    
    // Leads: Acceso por organizationId
    match /leads/{leadId} {
      allow read: if request.auth != null 
        && getUserOrg() == resource.data.organizationId;
      
      allow create: if request.auth != null 
        && request.resource.data.organizationId == getUserOrg();
      
      allow update, delete: if request.auth != null 
        && getUserOrg() == resource.data.organizationId;
    }
    
    // Organizaciones: Solo lectura para miembros
    match /organizations/{orgId} {
      allow read: if request.auth != null && getUserOrg() == orgId;
      allow write: if false; // Solo super-admins pueden modificar
    }
  }
}
```

## 📝 Índices Recomendados

Crear estos índices compuestos en Firestore Console:

### Colección `leads`
- `organizationId` (Ascending) + `createdAt` (Descending)
- `organizationId` (Ascending) + `status` (Ascending)
- `organizationId` (Ascending) + `assignedTo` (Ascending)

### Colección `users`
- `organizationId` (Ascending) + `role` (Ascending)

Estos índices mejorarán significativamente el rendimiento de las queries.
