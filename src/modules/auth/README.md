# 🔐 Sistema de Autenticación Completo

Sistema profesional de autenticación con Firebase Auth + Firestore, implementando flujo de creación de usuarios administrativos con configuración de contraseña en primer login.

## 🎯 Flujo Completo

### **1. Admin Crea Usuario Temporal**
```typescript
import { createTempUser } from '@/modules/auth';

const tempId = await createTempUser({
  email: 'usuario@correo.com',
  firstName: 'Juan',
  lastName: 'Pérez',
  role: 'asesor',
  organizationId: 'cosolar',
  createdBy: currentUser.uid,
});

// Resultado: users/TEMP_1701234567890_abc123
```

### **2. Usuario Intenta Login**
```typescript
// LoginForm.tsx
import { LoginForm } from '@/modules/auth';

// El usuario ingresa email + cualquier contraseña
// Sistema detecta automáticamente:
// - Si existe en Auth → Login normal
// - Si NO existe en Auth pero SÍ en Firestore TEMP → Redirige a /create-password
// - Si NO existe en ningún lado → Error
```

### **3. Usuario Crea Contraseña**
```typescript
// CreatePasswordForm.tsx
import { CreatePasswordForm } from '@/modules/auth';

// Flujo automático:
// 1. Valida que existe TEMP con ese email
// 2. Crea usuario en Auth → UID
// 3. Copia users/TEMP_xxx → users/<UID>
// 4. Elimina users/TEMP_xxx
// 5. Login automático → Dashboard
```

## 📁 Estructura del Módulo

```
src/modules/auth/
├── types/
│   └── AuthTypes.ts              # Interfaces y tipos
├── services/
│   ├── authService.ts            # Login, createPassword, logout
│   └── tempUserService.ts        # CRUD usuarios temporales
├── hooks/
│   ├── useLogin.ts               # Hook para login
│   └── useCreatePassword.ts      # Hook para crear contraseña
├── components/
│   ├── LoginForm.tsx             # Formulario de login
│   ├── CreatePasswordForm.tsx    # Formulario crear contraseña
│   └── FirstTimeMessage.tsx      # Mensaje "primera vez"
├── utils/
│   └── firebaseErrors.ts         # Manejo de errores Firebase
├── index.ts                      # Exports públicos
└── README.md                     # Esta documentación
```

## 🚀 Integración en tu App

### **Paso 1: Agregar Rutas**

```typescript
// src/App.tsx
import { LoginForm, CreatePasswordForm } from '@/modules/auth';

function App() {
  return (
    <Router>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/login" element={<LoginForm />} />
        <Route path="/create-password" element={<CreatePasswordForm />} />

        {/* Rutas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          {/* ... más rutas */}
        </Route>
      </Routes>
    </Router>
  );
}
```

### **Paso 2: Crear Usuario Temporal (Admin)**

```typescript
// En tu componente de administración
import { createTempUser } from '@/modules/auth';

const handleCreateUser = async (formData) => {
  try {
    const tempId = await createTempUser({
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
      role: formData.role,
      organizationId: 'cosolar',
      createdBy: currentUser.uid,
    });

    // Notificar al usuario por email/WhatsApp
    alert(`Usuario creado. Notifica a ${formData.email} que su cuenta está lista.`);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

### **Paso 3: ¡Listo!**

El sistema funciona automáticamente:
- Usuario va a `/login`
- Ingresa email + cualquier contraseña
- Sistema detecta que es TEMP
- Redirige a `/create-password?email=...`
- Usuario crea contraseña
- Login automático

## 🔧 API Completa

### **authService.ts**

#### `login(credentials: LoginCredentials): Promise<LoginResult>`
```typescript
const result = await login({
  email: 'user@example.com',
  password: 'password123',
});

// Resultado:
// { success: true } → Login exitoso
// { success: false, requiresPasswordSetup: true, email: '...' } → Usuario TEMP
// { success: false, error: '...' } → Error
```

#### `createPassword(input: CreatePasswordInput): Promise<CreatePasswordResult>`
```typescript
const result = await createPassword({
  email: 'user@example.com',
  password: 'SecurePass123',
  confirmPassword: 'SecurePass123',
});

// Resultado: { success: true, uid: 'xyz789', message: '...' }
```

#### `logout(): Promise<void>`
```typescript
await logout();
```

#### `validatePassword(password: string): { isValid: boolean; errors: string[] }`
```typescript
const { isValid, errors } = validatePassword('weak');
// { isValid: false, errors: ['Debe tener...', '...'] }
```

### **tempUserService.ts**

#### `createTempUser(input: CreateTempUserInput): Promise<string>`
```typescript
const tempId = await createTempUser({
  email: 'user@example.com',
  firstName: 'Juan',
  lastName: 'Pérez',
  role: 'asesor',
  organizationId: 'cosolar',
  createdBy: 'admin-uid',
});
// Retorna: 'TEMP_1701234567890_abc123'
```

#### `getTempUserByEmail(email: string): Promise<TempUser | null>`
```typescript
const tempUser = await getTempUserByEmail('user@example.com');
```

#### `copyTempUser(tempUser: TempUser, uid: string): Promise<void>`
```typescript
await copyTempUser(tempUser, 'xyz789');
```

#### `deleteTempUser(tempId: string): Promise<void>`
```typescript
await deleteTempUser('TEMP_1701234567890_abc123');
```

#### `generateTempId(): string`
```typescript
const tempId = generateTempId();
// 'TEMP_1701234567890_abc123'
```

#### `sanitizeUserData<T>(data: T): Partial<T>`
```typescript
const clean = sanitizeUserData({ name: 'John', age: null, city: '' });
// { name: 'John' }
```

## 🎣 Hooks

### **useLogin**
```typescript
import { useLogin } from '@/modules/auth';

const { loading, error, handleLogin, clearError } = useLogin();

// Uso
await handleLogin({
  email: 'user@example.com',
  password: 'password123',
});

// Redirige automáticamente según el resultado
```

### **useCreatePassword**
```typescript
import { useCreatePassword } from '@/modules/auth';

const {
  loading,
  error,
  passwordErrors,
  handleCreatePassword,
  validatePasswordStrength,
  clearError,
} = useCreatePassword();

// Validar en tiempo real
const isValid = validatePasswordStrength('SecurePass123');

// Crear contraseña
await handleCreatePassword({
  email: 'user@example.com',
  password: 'SecurePass123',
  confirmPassword: 'SecurePass123',
});
```

## 🎨 Componentes

### **LoginForm**
```typescript
import { LoginForm } from '@/modules/auth';

<Route path="/login" element={<LoginForm />} />
```

Características:
- ✅ Validación de email y contraseña
- ✅ Detección automática de usuarios TEMP
- ✅ Redirección inteligente
- ✅ Manejo de errores
- ✅ Loading states
- ✅ Dark mode

### **CreatePasswordForm**
```typescript
import { CreatePasswordForm } from '@/modules/auth';

<Route path="/create-password" element={<CreatePasswordForm />} />
```

Características:
- ✅ Validación de contraseña fuerte
- ✅ Indicador visual de fortaleza
- ✅ Confirmación de contraseña
- ✅ Mostrar/ocultar contraseña
- ✅ Requisitos en tiempo real
- ✅ Dark mode

### **FirstTimeMessage**
```typescript
import { FirstTimeMessage } from '@/modules/auth';

<FirstTimeMessage />
```

Mensaje informativo para usuarios nuevos.

## 🔐 Validaciones de Contraseña

- ✅ Mínimo 8 caracteres
- ✅ Al menos 1 letra mayúscula
- ✅ Al menos 1 letra minúscula
- ✅ Al menos 1 número

## 📊 Estructura de Datos

### **User (Usuario Real)**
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
  updatedAt: Timestamp;
}
```

### **TempUser (Usuario Temporal)**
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
  createdBy: string;
}
```

## 🔄 Diagrama de Flujo

```
┌─────────────────────────────────────────────────────────────┐
│                    ADMIN CREA USUARIO                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
                [Firestore: users/TEMP_xxx]
                {
                  email,
                  firstName,
                  lastName,
                  passwordConfigured: false
                }
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              USUARIO VA AL LOGIN                             │
└─────────────────────────────────────────────────────────────┘
                            ↓
            [Ingresa email + password]
                            ↓
            [signInWithEmailAndPassword]
                            ↓
                    ┌───────┴───────┐
                    │               │
                [Success]      [Error]
                    │               │
                    │               ↓
                    │     [Buscar en Firestore]
                    │               │
                    │       ┌───────┴───────┐
                    │       │               │
                    │   [Existe]      [No existe]
                    │       │               │
                    │       ↓               ↓
                    │  [Redirige]      [Error]
                    │  /create-password
                    │       │
                    ↓       ↓
                [Dashboard] │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│           USUARIO CREA CONTRASEÑA                            │
└─────────────────────────────────────────────────────────────┘
                            ↓
            [Valida TEMP existe]
                            ↓
            [createUserWithEmailAndPassword]
                            ↓
                    [UID: xyz789]
                            ↓
            [Copia: TEMP_xxx → xyz789]
                            ↓
            [Elimina: TEMP_xxx]
                            ↓
            [Login automático]
                            ↓
                    [Dashboard] ✅
```

## ⚠️ Consideraciones Importantes

1. **IDs Temporales**: Siempre empiezan con `TEMP_`
2. **Limpieza Automática**: Los TEMP se eliminan al crear contraseña
3. **Seguridad**: Solo usuarios con `passwordConfigured: true` pueden hacer login
4. **Sincronización**: UID de Auth = ID en Firestore
5. **Validaciones**: Todas las funciones tienen manejo de errores robusto
6. **Email**: Siempre se normaliza (trim + lowercase)

## 🐛 Troubleshooting

### Error: "No se encontró usuario temporal"
**Causa**: El admin no creó el usuario o el email no coincide  
**Solución**: Verificar que el email sea exactamente igual (case-insensitive)

### Error: "Email already in use"
**Causa**: El usuario ya tiene cuenta en Firebase Auth  
**Solución**: Debe usar login normal, no crear contraseña

### Error: "Weak password"
**Causa**: La contraseña no cumple los requisitos  
**Solución**: Verificar validaciones del lado del cliente

### Usuario no puede hacer login después de crear contraseña
**Causa**: Posible error en la copia de datos  
**Solución**: Verificar que el documento existe en `users/<UID>`

## 🧪 Testing

```typescript
// Ejemplo de test
import { validatePassword, generateTempId } from '@/modules/auth';

test('valida contraseña fuerte', () => {
  const { isValid } = validatePassword('SecurePass123');
  expect(isValid).toBe(true);
});

test('genera ID temporal válido', () => {
  const tempId = generateTempId();
  expect(tempId).toMatch(/^TEMP_\d+_[a-z0-9]+$/);
});
```

## 📝 Notas Técnicas

- **Firebase v9 Modular**: Sintaxis moderna
- **TypeScript**: Tipado estricto completo
- **React Hooks**: Componentes funcionales
- **React Router v6**: Navegación moderna
- **Tailwind CSS**: Estilos con utilidades
- **Dark Mode**: Soporte completo
- **Responsive**: Diseño adaptable
- **Accesibilidad**: Labels y ARIA correctos

## 🎉 Características

✅ **Flujo Completo** - Desde creación hasta login  
✅ **Detección Automática** - Identifica usuarios TEMP  
✅ **Validaciones** - Email y contraseña robustas  
✅ **Manejo de Errores** - Mensajes claros en español  
✅ **Loading States** - Feedback visual  
✅ **Dark Mode** - Soporte completo  
✅ **TypeScript** - Tipado estricto  
✅ **Modular** - Fácil de mantener  
✅ **Escalable** - Preparado para crecer  
✅ **Documentado** - README completo  

## 📚 Referencias

- [Firebase Auth Docs](https://firebase.google.com/docs/auth)
- [Firestore Docs](https://firebase.google.com/docs/firestore)
- [React Router](https://reactrouter.com/)
- [TypeScript](https://www.typescriptlang.org/)
