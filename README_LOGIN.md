# 🔐 Sistema de Login - COSOLAR

## Cómo Funciona

El sistema de login está configurado para que los usuarios **solo escriban su nombre de usuario**, sin necesidad de escribir el dominio completo del email.

### Ejemplo de Login

**Usuario escribe:**
```
Usuario: cto
Contraseña: ••••••••
```

**Sistema convierte a:**
```
Email completo: cto@cosolar.com.co
```

## Configuración Actual

En `src/config/branding.ts`:

```typescript
export const APP_CONFIG = {
  clientName: "COSOLAR Energía",
  emailDomain: "@cosolar.com.co",  // ← Dominio que se concatena automáticamente
  organizationId: "cosolar",       // ← ID de la organización en Firestore
};
```

## Crear un Nuevo Usuario

### Paso 1: Crear en Firebase Authentication

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Authentication → Users → Add user
3. Email: `cto@cosolar.com.co` (email completo con dominio)
4. Password: Define una contraseña
5. **Copia el UID** del usuario creado

### Paso 2: Crear Perfil en Firestore

1. Firestore Database → Colección `users`
2. Add document
3. Document ID: **Pega el UID** del paso anterior
4. Campos:

```json
{
  "email": "cto@cosolar.com.co",
  "displayName": "CTO COSOLAR",
  "organizationId": "cosolar",
  "role": "admin",
  "createdAt": [timestamp actual],
  "updatedAt": [timestamp actual]
}
```

### Paso 3: Iniciar Sesión

1. Ve al login de la aplicación
2. Usuario: `cto` (sin el dominio)
3. Contraseña: La que definiste
4. ✅ Listo

## Roles Disponibles

- **admin**: Acceso total
- **user**: Permisos estándar
- **viewer**: Solo lectura

## Cambiar Rol de un Usuario

1. Firestore Database → Colección `users`
2. Busca el documento del usuario (por UID)
3. Edita el campo `role`
4. Guarda
5. El usuario debe cerrar sesión y volver a iniciar

## Para Otra Empresa

Si quieres usar este template para otra empresa, lee: `CONFIGURACION_EMPRESA.md`

Solo necesitas cambiar 2 valores en `src/config/branding.ts`:
```typescript
emailDomain: "@tu-empresa.com"
organizationId: "tu-empresa"
```

## Troubleshooting

### Error: "Usuario no encontrado en la base de datos"

**Causa:** El usuario existe en Firebase Auth pero no en Firestore.

**Solución:** Crea el documento en Firestore colección `users` con el UID del usuario.

### Error: "Credenciales inválidas"

**Causa:** Usuario o contraseña incorrectos.

**Solución:** 
- Verifica que el usuario exista en Firebase Auth con el email completo
- Verifica la contraseña
- Recuerda: solo escribes el usuario (sin dominio) en el login

### El usuario no puede ver datos

**Causa:** El `organizationId` no coincide.

**Solución:** 
- Verifica que el campo `organizationId` en el documento del usuario sea `"cosolar"`
- Verifica que los datos (leads, etc.) también tengan `organizationId: "cosolar"`

## Seguridad

✅ **Multi-tenancy:** Cada organización solo ve sus propios datos
✅ **Roles:** Control de permisos por usuario
✅ **Firebase Rules:** Configurar reglas de seguridad en Firestore
✅ **Autenticación:** Solo usuarios autenticados pueden acceder

## Estructura de Datos

```
Firestore
├── users/
│   ├── {uid}/
│   │   ├── email: "cto@cosolar.com.co"
│   │   ├── displayName: "CTO COSOLAR"
│   │   ├── organizationId: "cosolar"
│   │   └── role: "admin"
│   └── ...
│
└── leads/
    ├── {leadId}/
    │   ├── organizationId: "cosolar"
    │   ├── name: "Cliente"
    │   └── ...
    └── ...
```

Todos los documentos tienen `organizationId` para filtrar por organización.
