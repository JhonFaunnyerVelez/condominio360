# 🔐 Sistema de Autenticación - Documentación

## Descripción General

Este sistema de autenticación está diseñado para aplicaciones multi-tenant (multi-empresa) usando Firebase Authentication y Firestore. Cada usuario pertenece a una organización específica, y todos los datos están aislados por `organizationId`.

## 📁 Estructura del Sistema

```
src/
├── contexts/
│   └── AuthContext.tsx         # Contexto de autenticación centralizado
├── types/
│   └── auth.ts                 # Tipos TypeScript para autenticación
├── services/
│   └── firestoreService.ts     # Funciones CRUD con aislamiento de datos
├── components/
│   └── layout/
│       ├── ProtectedRoute.tsx  # Componente para proteger rutas
│       └── MainLayout.tsx      # Layout principal con Sidebar
├── pages/
│   ├── LoginPage.tsx           # Página de inicio de sesión
│   └── DashboardPage.tsx       # Dashboard principal
└── App.tsx                     # Configuración de rutas
```

## 🔥 Configuración de Firebase

### 1. Variables de Entorno

Copia `.env.example` a `.env` y configura tus credenciales de Firebase:

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

### 2. Estructura de Firestore

#### Colección: `users`

Cada documento de usuario debe tener esta estructura:

```typescript
{
  organizationId: "cosolar_001",  // ID único de la organización
  role: "admin",                   // "admin" | "user" | "viewer"
  email: "usuario@cosolar.com",
  displayName: "Juan Pérez",
  photoURL: "https://...",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**Ejemplo de creación manual en Firestore Console:**

1. Ir a Firestore Database
2. Crear colección `users`
3. Crear documento con el UID del usuario de Authentication
4. Agregar los campos anteriores

#### Colección: `leads` (ejemplo)

```typescript
{
  organizationId: "cosolar_001",  // ⚠️ OBLIGATORIO
  name: "Cliente Potencial",
  email: "cliente@example.com",
  phone: "+1234567890",
  status: "pending",
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## 🚀 Uso del Sistema

### 1. AuthContext

El `AuthContext` provee:

- **user**: Objeto `UserContext` con datos del usuario logueado
- **loading**: Estado de carga de la autenticación
- **login(email, password)**: Función para iniciar sesión
- **logout()**: Función para cerrar sesión

#### Ejemplo de uso:

```typescript
import { useAuth } from './contexts/AuthContext';

function MyComponent() {
  const { user, loading, logout } = useAuth();

  if (loading) return <div>Cargando...</div>;
  
  if (!user) return <div>No autenticado</div>;

  return (
    <div>
      <p>Bienvenido, {user.email}</p>
      <p>Organización: {user.organizationId}</p>
      <p>Rol: {user.role}</p>
      <button onClick={logout}>Cerrar Sesión</button>
    </div>
  );
}
```

### 2. ProtectedRoute

Protege rutas automáticamente. Redirige a `/login` si no hay usuario autenticado.

```typescript
// En App.tsx
<Route element={<ProtectedRoute />}>
  <Route element={<MainLayout />}>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/leads" element={<LeadsPage />} />
  </Route>
</Route>
```

### 3. Firestore Service

Todas las funciones inyectan automáticamente el `organizationId`:

```typescript
import { getLeads, addLead } from './services/firestoreService';
import { useAuth } from './contexts/AuthContext';

function LeadsPage() {
  const { user } = useAuth();
  
  // Obtener leads
  const leads = await getLeads(user!.organizationId);
  
  // Crear lead
  await addLead({
    name: "Nuevo Cliente",
    email: "cliente@example.com"
  }, user!.organizationId);
}
```

**⚠️ IMPORTANTE**: Siempre pasa el `organizationId` del usuario logueado a las funciones de Firestore.

## 🔒 Seguridad Multi-Tenant

### Doble Capa de Seguridad

1. **Nivel de Código**: Todas las queries filtran por `organizationId`
2. **Nivel de Firestore Rules**: (Recomendado)

```javascript
// Firestore Security Rules (ejemplo)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Regla para leads
    match /leads/{leadId} {
      allow read, write: if request.auth != null 
        && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.organizationId 
        == resource.data.organizationId;
    }
    
    // Regla para usuarios
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false; // Solo administradores pueden modificar usuarios
    }
  }
}
```

## 🎨 Modo Oscuro

Toda la interfaz está diseñada para funcionar en modo oscuro. Las clases de Tailwind usan la variante `dark:`:

```tsx
<div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
  Contenido
</div>
```

## 🧪 Testing

### Crear Usuario de Prueba

1. **Firebase Authentication**:
   - Ir a Firebase Console > Authentication
   - Crear usuario con email y contraseña

2. **Firestore**:
   - Ir a Firestore Database
   - En colección `users`, crear documento con el UID del usuario
   - Agregar campos: `organizationId`, `role`, `email`, `displayName`

3. **Login**:
   - Acceder a `/login`
   - Usar las credenciales creadas

## 📝 Extender el Sistema

### Agregar nueva colección

```typescript
// En firestoreService.ts

export async function getProjects(organizationId: string) {
  const q = query(
    collection(db, 'projects'),
    where('organizationId', '==', organizationId)
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
}

export async function addProject(data: any, organizationId: string) {
  const projectData = {
    ...data,
    organizationId, // 👈 Inyección obligatoria
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };
  
  const docRef = await addDoc(collection(db, 'projects'), projectData);
  return docRef.id;
}
```

### Agregar nueva ruta protegida

```typescript
// En App.tsx
<Route element={<ProtectedRoute />}>
  <Route element={<MainLayout />}>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/projects" element={<ProjectsPage />} />
    {/* 👆 Nueva ruta */}
  </Route>
</Route>
```

## 🐛 Troubleshooting

### Error: "Usuario no encontrado en la base de datos"

**Causa**: El usuario existe en Authentication pero no tiene documento en Firestore.

**Solución**: Crear documento en `users/{uid}` con los campos requeridos.

### Error: "Cannot find module '@tailwindcss/postcss'"

**Causa**: Versión incorrecta de Tailwind CSS.

**Solución**: 
```bash
npm install -D tailwindcss@^3.4.17
```

### El usuario no puede ver los datos después de login

**Causa**: El `organizationId` no coincide o no está configurado.

**Solución**: Verificar que el documento del usuario en Firestore tenga el campo `organizationId` correcto.

## 📚 Referencias

- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS Dark Mode](https://tailwindcss.com/docs/dark-mode)
