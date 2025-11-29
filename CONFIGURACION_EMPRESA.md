# 🏢 Configuración para Otra Empresa

Este template está diseñado para ser reutilizado por cualquier empresa. Solo necesitas cambiar la configuración en un archivo.

## Archivo de Configuración

**Ubicación:** `src/config/branding.ts`

```typescript
export const APP_CONFIG = {
  // Nombre de la empresa
  clientName: "COSOLAR Energía",
  
  // Logo (coloca tu logo en /public/images/)
  logoPath: "/images/cosolar-logo.svg",

  // Contacto
  supportEmail: "soporte@cosolar.com",
  portalTitle: "Panel Administrativo | COSOLAR",
  
  // 🔑 Configuración de autenticación
  emailDomain: "@cosolar.com.co", // Dominio de email de tu empresa
  organizationId: "cosolar", // ID único de tu organización
};
```

## Pasos para Configurar una Nueva Empresa

### 1. Editar `src/config/branding.ts`

```typescript
export const APP_CONFIG = {
  clientName: "Mi Empresa S.A.",
  logoPath: "/images/mi-empresa-logo.svg",
  supportEmail: "soporte@miempresa.com",
  portalTitle: "Panel Administrativo | Mi Empresa",
  
  // ⚠️ IMPORTANTE: Cambia estos valores
  emailDomain: "@miempresa.com",
  organizationId: "miempresa",
};
```

### 2. Agregar tu Logo

1. Coloca tu logo en: `public/images/tu-logo.svg`
2. Actualiza `logoPath` en la configuración

### 3. Configurar Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/)
2. Habilita **Authentication** con Email/Password
3. Crea la base de datos **Firestore**
4. Copia las credenciales a tu archivo `.env`:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_auth_domain
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

### 4. Crear Usuarios

#### Opción A: Desde Firebase Console (Recomendado)

1. Ve a **Authentication** → **Add user**
2. Email: `admin@miempresa.com` (debe terminar con tu `emailDomain`)
3. Contraseña: Define una contraseña segura
4. Ve a **Firestore Database** → Colección `users`
5. Crea un documento con el UID del usuario:

```json
{
  "email": "admin@miempresa.com",
  "displayName": "Administrador",
  "organizationId": "miempresa",
  "role": "admin",
  "createdAt": [timestamp],
  "updatedAt": [timestamp]
}
```

#### Opción B: Los usuarios inician sesión directamente

Si ya creaste el usuario en Firebase Auth, solo necesita:
1. Ir al login
2. Escribir su usuario (sin el dominio): `admin`
3. El sistema concatena automáticamente: `admin@miempresa.com`
4. Inicia sesión y listo

## Cómo Funciona el Login

### Usuario ve esto:
```
┌─────────────────────────────┐
│ Usuario: [cto____________]  │  ← Solo escribe "cto"
│          @cosolar.com.co    │  ← Dominio se muestra automáticamente
│                             │
│ Contraseña: [••••••••••••]  │
└─────────────────────────────┘
```

### Sistema hace esto:
```javascript
// Usuario escribe: "cto"
const username = "cto";

// Sistema concatena el dominio configurado
const fullEmail = username + APP_CONFIG.emailDomain;
// Resultado: "cto@cosolar.com.co"

// Inicia sesión con el email completo
await login(fullEmail, password);
```

## Estructura de Datos en Firestore

### Colección: `users`
Documento ID = UID del usuario en Firebase Auth

```json
{
  "email": "admin@miempresa.com",
  "displayName": "Nombre del Usuario",
  "organizationId": "miempresa",
  "role": "admin",
  "createdAt": "2024-11-29T...",
  "updatedAt": "2024-11-29T..."
}
```

### Colección: `leads`
Todos los leads tienen `organizationId` para multi-tenancy

```json
{
  "organizationId": "miempresa",
  "name": "Cliente Potencial",
  "email": "cliente@example.com",
  // ... otros campos
}
```

## Roles Disponibles

- **admin**: Acceso total al sistema
- **user**: Usuario estándar con permisos de lectura/escritura
- **viewer**: Solo lectura

## Multi-Tenancy

El sistema está diseñado para soportar múltiples organizaciones en la misma base de datos:

- Cada usuario tiene un `organizationId`
- Todas las consultas filtran por `organizationId`
- Los usuarios solo ven datos de su organización

### Ejemplo con 2 empresas:

**Empresa A (cosolar):**
```typescript
emailDomain: "@cosolar.com.co"
organizationId: "cosolar"
```

**Empresa B (otra-empresa):**
```typescript
emailDomain: "@otra-empresa.com"
organizationId: "otra-empresa"
```

Ambas pueden usar la misma base de datos Firebase, pero los datos están completamente aislados por `organizationId`.

## Checklist de Configuración

- [ ] Editar `src/config/branding.ts`
- [ ] Cambiar `clientName`
- [ ] Cambiar `logoPath` y agregar logo en `/public/images/`
- [ ] Cambiar `supportEmail`
- [ ] Cambiar `emailDomain` (debe incluir el @)
- [ ] Cambiar `organizationId` (sin espacios, minúsculas)
- [ ] Configurar Firebase (proyecto, auth, firestore)
- [ ] Crear archivo `.env` con credenciales
- [ ] Crear primer usuario admin en Firebase Auth
- [ ] Crear perfil del usuario en Firestore colección `users`
- [ ] Probar login con usuario (sin dominio) + contraseña

## Soporte

Si tienes problemas, verifica:
1. El `emailDomain` incluye el `@`
2. El `organizationId` coincide en todos los documentos
3. Los usuarios en Firebase Auth tienen el email completo
4. Los documentos en Firestore `users` tienen el mismo UID
