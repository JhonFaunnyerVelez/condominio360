# 👥 Módulo de Gestión de Usuarios

Sistema completo de gestión de usuarios para COSOLAR con CRUD, roles y configuración de contraseña en el primer login.

## 🎯 Características

### ✅ Funcionalidades Implementadas

- **CRUD Completo**: Crear, leer, actualizar y eliminar usuarios
- **Roles en Español**: Administrador y Asesor
- **Estados**: Activo, Inactivo, Pendiente
- **Tabla Interactiva**: Búsqueda, filtros y acciones rápidas
- **Configuración de Contraseña**: Flujo para primer login
- **Permisos Granulares**: Sistema de permisos por rol
- **Soft Delete**: Desactivar usuarios sin eliminarlos
- **Sincronización Automática**: Con Firebase Auth

## 📋 Estructura de Usuario

```typescript
interface User {
  id: string;
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  photoURL?: string;
  phone?: string;
  position?: string;
  status: 'active' | 'inactive' | 'pending';
  role: 'administrador' | 'asesor';
  
  permissions: {
    canCreateQuotes?: boolean;
    canEditQuotes?: boolean;
    canDeleteQuotes?: boolean;
    canManageUsers?: boolean;
    canViewReports?: boolean;
    canManageProjects?: boolean;
  };
  
  organizationId: string;
  branch?: string;
  department?: string;
  
  isFirstLogin: boolean;
  passwordConfigured: boolean;
  mustChangePassword: boolean;
  
  createdAt: Timestamp;
  createdBy: string;
  updatedAt: Timestamp;
  updatedBy: string;
  lastLoginAt?: Timestamp;
}
```

## 🔐 Roles y Permisos

### Administrador
- ✅ Crear cotizaciones
- ✅ Editar cotizaciones
- ✅ Eliminar cotizaciones
- ✅ Gestionar usuarios
- ✅ Ver reportes
- ✅ Gestionar proyectos

### Asesor
- ❌ Crear cotizaciones
- ❌ Editar cotizaciones
- ❌ Eliminar cotizaciones
- ❌ Gestionar usuarios
- ✅ Ver reportes
- ❌ Gestionar proyectos

## 🚀 Uso

### Crear Usuario

1. Ir a **Usuarios** en el menú lateral
2. Clic en **Nuevo Usuario**
3. Llenar el formulario:
   - Nombre *
   - Apellido *
   - Email *
   - Teléfono
   - Cargo
   - Rol * (Administrador/Asesor)
   - Sucursal
   - Departamento
4. Clic en **Crear Usuario**

El usuario recibirá estado `pending` y deberá configurar su contraseña en el primer login.

### Editar Usuario

1. En la tabla de usuarios, clic en el icono de **Editar** (lápiz)
2. Modificar los campos necesarios
3. Clic en **Guardar Cambios**

**Nota**: El email no se puede modificar.

### Desactivar/Activar Usuario

- Clic en el icono de **Power** para desactivar un usuario activo
- Clic en el icono de **Power** para activar un usuario inactivo

Los usuarios desactivados no pueden iniciar sesión.

### Eliminar Usuario

1. Clic en el icono de **Eliminar** (papelera)
2. Confirmar la acción

**⚠️ Advertencia**: Esta acción es permanente y no se puede deshacer.

## 🔄 Flujo de Primer Login

### Para Usuarios Nuevos

1. El administrador crea el usuario con email
2. Usuario recibe credenciales (email + contraseña temporal)
3. Usuario inicia sesión por primera vez
4. Sistema detecta `isFirstLogin: true` y `passwordConfigured: false`
5. Se muestra pantalla de **Configuración de Contraseña**
6. Usuario configura su nueva contraseña
7. Sistema actualiza:
   - `passwordConfigured: true`
   - `mustChangePassword: false`
   - `status: 'active'`
   - `isFirstLogin: false`
8. Usuario es redirigido al dashboard

### Requisitos de Contraseña

- Mínimo 6 caracteres
- Se recomienda combinar letras y números

## 📊 Estadísticas

El módulo muestra en tiempo real:

- **Total Usuarios**: Todos los usuarios registrados
- **Activos**: Usuarios con acceso al sistema
- **Inactivos**: Usuarios desactivados
- **Pendientes**: Usuarios que no han configurado contraseña

## 🔍 Búsqueda y Filtros

La búsqueda permite filtrar por:
- Nombre completo
- Email
- Cargo
- Sucursal

## 📁 Archivos Creados

```
src/
├── types/
│   └── user.ts                          # Tipos TypeScript
├── services/
│   └── usersService.ts                  # Servicio CRUD
├── components/
│   ├── users/
│   │   ├── UsersTable.tsx              # Tabla de usuarios
│   │   └── UserModal.tsx               # Modal crear/editar
│   └── auth/
│       └── SetupPassword.tsx           # Configuración de contraseña
├── pages/
│   └── Users.tsx                        # Página principal
└── contexts/
    └── AuthContext.tsx                  # Actualizado con flujo de primer login

scripts/
└── create-admin-user.ts                 # Script para crear admin inicial
```

## 🛠️ Servicios Disponibles

### `usersService.ts`

```typescript
// Obtener usuarios de una organización
getUsers(organizationId: string): Promise<User[]>

// Obtener usuario por ID
getUserById(userId: string): Promise<User | null>

// Obtener usuario por email
getUserByEmail(email: string): Promise<User | null>

// Crear usuario
createUser(data: CreateUserInput, organizationId: string, createdBy: string): Promise<string>

// Actualizar usuario
updateUser(userId: string, data: UpdateUserInput, updatedBy: string): Promise<void>

// Desactivar usuario
deactivateUser(userId: string, updatedBy: string): Promise<void>

// Activar usuario
activateUser(userId: string, updatedBy: string): Promise<void>

// Eliminar usuario
deleteUser(userId: string): Promise<void>

// Actualizar último login
updateLastLogin(userId: string): Promise<void>

// Marcar contraseña configurada
markPasswordConfigured(userId: string): Promise<void>

// Sincronizar perfil con Firebase Auth
syncUserProfile(uid: string, email: string, displayName?: string): Promise<User>
```

## 🎨 Componentes

### `UsersTable`

Tabla interactiva con:
- Avatar o iniciales
- Información del usuario
- Badges de rol y estado
- Acciones (Editar, Activar/Desactivar, Eliminar)
- Formato de fechas en español

### `UserModal`

Modal para crear/editar con:
- Validación de campos
- Campos requeridos marcados con *
- Email deshabilitado en modo edición
- Selector de roles
- Manejo de errores

### `SetupPassword`

Pantalla de configuración de contraseña con:
- Validación de contraseña
- Confirmación de contraseña
- Mostrar/ocultar contraseña
- Requisitos visibles
- Diseño moderno y responsive

## 🔧 Configuración Inicial

### Crear Usuario Administrador

Ejecutar el script para crear el usuario admin inicial:

```bash
npx tsx scripts/create-admin-user.ts
```

Esto creará el usuario:
- **Email**: cto@cosolar.com.co
- **Nombre**: Jhon Vélez
- **Rol**: Administrador
- **UID**: kiP0IAzMZOUNQu8BBNNrbIUG7fm1

## 🔒 Seguridad

### Reglas de Firestore Recomendadas

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      // Leer: Usuario autenticado puede leer su propio perfil
      allow read: if request.auth != null && request.auth.uid == userId;
      
      // Leer todos: Solo administradores
      allow list: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'administrador';
      
      // Crear/Actualizar: Solo administradores
      allow create, update: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'administrador';
      
      // Eliminar: Solo administradores
      allow delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'administrador';
    }
  }
}
```

## 📝 Campos Futuros

El tipo `User` incluye campos preparados para futuras funcionalidades:

- `address`: Dirección del usuario
- `emergencyContact`: Contacto de emergencia
- `hireDate`: Fecha de contratación
- `birthDate`: Fecha de nacimiento
- `notes`: Notas adicionales

## 🐛 Solución de Problemas

### Usuario no puede iniciar sesión

1. Verificar que `status === 'active'`
2. Verificar que `passwordConfigured === true`
3. Revisar en Firebase Auth que el usuario existe

### Error al crear usuario

1. Verificar que el email no esté duplicado
2. Verificar permisos en Firestore
3. Revisar consola del navegador

### No aparece pantalla de configuración de contraseña

1. Verificar que `isFirstLogin === true`
2. Verificar que `passwordConfigured === false`
3. Revisar `AuthContext` en consola

## 🎯 Próximas Mejoras

- [ ] Importación masiva de usuarios (CSV/Excel)
- [ ] Exportación de usuarios
- [ ] Historial de cambios
- [ ] Notificaciones por email
- [ ] Permisos personalizados por usuario
- [ ] Grupos de usuarios
- [ ] Integración con Active Directory
- [ ] Autenticación de dos factores (2FA)

## 📞 Soporte

Para soporte técnico, contacta a: cto@cosolar.com.co

---

**Desarrollado para COSOLAR** ☀️
