# 🔧 Solución: Usuario no puede iniciar sesión

## Problema

El usuario `cto@cosolar.com.co` existe en Firebase Authentication pero **NO puede iniciar sesión** porque falta su perfil en Firestore.

## ¿Por qué sucede esto?

El sistema requiere que cada usuario tenga:
1. ✅ Una cuenta en **Firebase Authentication** (ya la tienes)
2. ❌ Un documento en **Firestore** en la colección `users` (esto falta)

Cuando intentas iniciar sesión, el sistema:
1. Autentica con Firebase Auth ✅
2. Busca el perfil en Firestore ❌ (no lo encuentra)
3. Cierra la sesión automáticamente por seguridad

## Solución 1: Usar la Consola de Firebase (RECOMENDADO)

### Paso 1: Ir a Firestore
1. Abre [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto
3. Ve a **Firestore Database** en el menú lateral

### Paso 2: Obtener el UID del usuario
1. Ve a **Authentication** > **Users**
2. Busca el usuario `cto@cosolar.com.co`
3. **Copia su UID** (es un código como: `abc123xyz456`)

### Paso 3: Crear el documento en Firestore
1. Regresa a **Firestore Database**
2. Si no existe, crea la colección `users`
3. Haz clic en **"Add document"** o **"Agregar documento"**
4. En **Document ID**, pega el **UID** que copiaste
5. Agrega los siguientes campos:

| Campo | Tipo | Valor |
|-------|------|-------|
| `email` | string | `cto@cosolar.com.co` |
| `displayName` | string | `CTO COSOLAR` (o el nombre que prefieras) |
| `organizationId` | string | `cosolar` (o el ID de tu organización) |
| `role` | string | `admin` (opciones: admin, manager, sales, viewer) |
| `createdAt` | timestamp | (fecha actual) |
| `updatedAt` | timestamp | (fecha actual) |

6. Haz clic en **Save** o **Guardar**

### Paso 4: Probar el login
1. Recarga tu aplicación
2. Intenta iniciar sesión con `cto@cosolar.com.co`
3. ✅ ¡Debería funcionar!

---

## Solución 2: Usar script automatizado

Si prefieres usar un script:

### 1. Editar el script
Abre `scripts/add-user-profile-simple.ts` y configura:

```typescript
// Configuración de Firebase (líneas 8-14)
const firebaseConfig = {
  apiKey: "TU_API_KEY", // ⚠️ Reemplaza con tu API Key
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto-id",
  // ... etc
};

// Datos del usuario (líneas 17-23)
const USER_CONFIG = {
  email: 'cto@cosolar.com.co',
  password: 'TU_CONTRASEÑA_REAL', // ⚠️ Cambia esto
  displayName: 'CTO COSOLAR',
  organizationId: 'cosolar', // ⚠️ Verifica este ID
  role: 'admin'
};
```

### 2. Ejecutar el script
```bash
npx tsx scripts/add-user-profile-simple.ts
```

El script te mostrará el progreso y confirmará cuando el perfil se haya creado.

---

## Verificación

Para verificar que todo está correcto:

1. Abre la consola del navegador (F12)
2. Intenta iniciar sesión
3. Deberías ver en la consola:
   ```
   🔑 Usuario autenticado - UID: abc123...
   📧 Email: cto@cosolar.com.co
   ✅ Perfil cargado: { uid: '...', email: '...', organizationId: 'cosolar', role: 'admin' }
   ```

Si ves un error como:
```
❌ Error al cargar el perfil del usuario: Usuario no encontrado en la base de datos
```

Significa que el documento en Firestore aún no existe o el UID no coincide.

---

## Roles disponibles

- **admin**: Acceso total al sistema
- **manager**: Gestión de leads y reportes
- **sales**: Acceso a leads y ventas
- **viewer**: Solo lectura

---

## Notas importantes

⚠️ **Seguridad**: El `organizationId` es crítico. Todos los datos del usuario estarán filtrados por este ID.

⚠️ **UID**: El ID del documento en Firestore **DEBE** ser exactamente el mismo que el UID en Firebase Authentication.

⚠️ **Campos requeridos**: Los campos `email`, `organizationId` y `role` son obligatorios.
