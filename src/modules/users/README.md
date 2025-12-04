# 📦 Módulo de Gestión de Usuarios

Sistema completo de gestión de usuarios con Firebase Auth y Firestore, implementando un flujo de registro en dos etapas.

## 🎯 Flujo de Trabajo

### 1. Admin Crea Usuario Temporal
```typescript
import { AdminCreateUserForm } from '@/modules/users';

<AdminCreateUserForm 
  onSuccess={() => console.log('Usuario creado')}
  onCancel={() => console.log('Cancelado')}
/>
```

**Resultado:**
- Se crea documento en Firestore: `users/TEMP_<timestamp>_<random>`
- Estado: `passwordConfigured: false`, `status: 'pending'`
- El admin notifica al usuario por email/WhatsApp

### 2. Usuario Crea su Contraseña
```typescript
import { UserCreatePasswordPage } from '@/modules/users';

// En tu router
<Route path="/create-password" element={<UserCreatePasswordPage />} />
```

**Proceso:**
1. Usuario ingresa email y contraseña
2. Sistema verifica que existe usuario temporal con ese email
3. Crea usuario en Firebase Auth → Obtiene UID
4. Copia datos de `users/TEMP_xxx` → `users/<UID>`
5. Elimina documento temporal
6. Redirige al dashboard (login automático)

## 📁 Estructura

```
src/modules/users/
├── types/
│   └── UserTypes.ts          # Interfaces y tipos
├── services/
│   └── userService.ts        # Lógica de negocio
├── hooks/
│   └── useCreatePassword.ts  # Hook para crear contraseña
├── components/
│   ├── AdminCreateUserForm.tsx       # Formulario admin
│   └── UserCreatePasswordPage.tsx    # Página usuario
├── utils/
│   └── userConverters.ts     # Utilidades y conversores
├── index.ts                  # Exports públicos
└── README.md                 # Esta documentación
```

## 🔧 API del Servicio

### `createTemporaryUser(input: CreateUserInput)`
Crea un usuario temporal en Firestore.

```typescript
const result = await createTemporaryUser({
  email: 'user@example.com',
  firstName: 'Juan',
  lastName: 'Pérez',
  role: 'asesor',
  organizationId: 'cosolar',
  createdBy: currentUser.uid,
});

// Retorna: { tempId: 'TEMP_...', email: 'user@example.com' }
```

### `getTemporaryUserByEmail(email: string)`
Busca un usuario temporal por email.

```typescript
const tempUser = await getTemporaryUserByEmail('user@example.com');
// Retorna: TemporaryUser | null
```

### `registerPassword(input: RegisterPasswordInput)`
Registra la contraseña del usuario (flujo completo).

```typescript
const result = await registerPassword({
  email: 'user@example.com',
  password: 'SecurePass123',
});

// Retorna: { success: true, uid: 'xyz789', message: '...' }
```

### `copyTempUserToUID(tempUser: TemporaryUser, uid: string)`
Copia el documento temporal al UID real.

### `deleteTempUser(tempId: string)`
Elimina un documento temporal.

### `getUserByUID(uid: string)`
Obtiene un usuario por su UID.

### `getUsersByOrganization(organizationId: string)`
Obtiene todos los usuarios activos de una organización.

### `getTemporaryUsersByOrganization(organizationId: string)`
Obtiene todos los usuarios temporales de una organización.

## 🎣 Hook: useCreatePassword

```typescript
import { useCreatePassword } from '@/modules/users';

const {
  loading,
  error,
  passwordErrors,
  handleCreatePassword,
  validatePasswordStrength,
  clearError,
} = useCreatePassword();

// Uso
await handleCreatePassword({
  email: 'user@example.com',
  password: 'SecurePass123',
});
```

## 🛠️ Utilidades

### `generateTempId()`
Genera un ID temporal único.
```typescript
const tempId = generateTempId();
// 'TEMP_1701234567890_abc123'
```

### `sanitizeUserData(data)`
Elimina campos undefined/null/vacíos.

### `isValidEmail(email)`
Valida formato de email.

### `validatePassword(password)`
Valida fortaleza de contraseña.
```typescript
const { isValid, errors } = validatePassword('weak');
// { isValid: false, errors: ['Debe tener...', '...'] }
```

## 🔐 Validaciones de Contraseña

- Mínimo 8 caracteres
- Al menos 1 letra mayúscula
- Al menos 1 letra minúscula
- Al menos 1 número

## 📊 Estructura de Datos

### User (Usuario Real)
```typescript
{
  id: string;                    // UID de Firebase Auth
  email: string;
  displayName: string;
  firstName: string;
  lastName: string;
  role: 'administrador' | 'asesor';
  status: 'active' | 'inactive' | 'pending';
  passwordConfigured: true;      // ✅
  organizationId: string;
  createdAt: Timestamp;
  // ... más campos
}
```

### TemporaryUser (Usuario Temporal)
```typescript
{
  tempId: string;                // 'TEMP_...'
  email: string;
  firstName: string;
  lastName: string;
  role: 'administrador' | 'asesor';
  status: 'pending';
  passwordConfigured: false;     // ❌
  organizationId: string;
  createdAt: Timestamp;
  // ... más campos
}
```

## 🚀 Integración en tu App

### 1. Actualizar LoginPage

```typescript
// src/pages/LoginPage.tsx
import { getTemporaryUserByEmail } from '@/modules/users';

const handleLogin = async (email, password) => {
  try {
    await login(email, password);
    navigate('/');
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      // Verificar si existe usuario temporal
      const tempUser = await getTemporaryUserByEmail(email);
      
      if (tempUser) {
        // Redirigir a crear contraseña
        navigate('/create-password', { state: { email } });
        return;
      }
    }
    
    setError('Email o contraseña incorrectos');
  }
};
```

### 2. Agregar Ruta

```typescript
// src/App.tsx
import { UserCreatePasswordPage } from '@/modules/users';

<Route path="/create-password" element={<UserCreatePasswordPage />} />
```

### 3. Usar en Página de Usuarios

```typescript
// src/pages/Users.tsx
import { AdminCreateUserForm } from '@/modules/users';

const [showCreateForm, setShowCreateForm] = useState(false);

{showCreateForm && (
  <AdminCreateUserForm
    onSuccess={() => {
      setShowCreateForm(false);
      loadUsers();
    }}
    onCancel={() => setShowCreateForm(false)}
  />
)}
```

## ⚠️ Consideraciones Importantes

1. **IDs Temporales**: Siempre empiezan con `TEMP_`
2. **Limpieza**: Los documentos temporales se eliminan automáticamente al crear la contraseña
3. **Seguridad**: Solo usuarios con `passwordConfigured: true` pueden hacer login
4. **Sincronización**: El UID de Auth siempre coincide con el ID en Firestore
5. **Validaciones**: Todas las funciones tienen manejo de errores robusto

## 🧪 Testing

```typescript
// Ejemplo de test
import { validatePassword, isValidEmail } from '@/modules/users';

test('valida email correctamente', () => {
  expect(isValidEmail('test@example.com')).toBe(true);
  expect(isValidEmail('invalid')).toBe(false);
});

test('valida contraseña fuerte', () => {
  const { isValid } = validatePassword('SecurePass123');
  expect(isValid).toBe(true);
});
```

## 📝 Notas

- **Firebase v9 Modular**: Todo el código usa la sintaxis modular
- **TypeScript**: Tipado estricto en todo el módulo
- **React Hooks**: Componentes funcionales con hooks
- **Tailwind CSS**: Estilos con clases de utilidad
- **Dark Mode**: Soporte completo para modo oscuro

## 🐛 Troubleshooting

### Error: "No se encontró usuario temporal"
- Verificar que el admin haya creado el usuario
- Verificar que el email sea exactamente igual (case-insensitive)

### Error: "Email already in use"
- El usuario ya tiene cuenta en Firebase Auth
- Debe usar login normal, no crear contraseña

### Error: "Weak password"
- La contraseña no cumple los requisitos
- Verificar validaciones del lado del cliente

## 📚 Referencias

- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Firestore Docs](https://firebase.google.com/docs/firestore)
- [React Router](https://reactrouter.com/)
