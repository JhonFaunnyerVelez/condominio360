# 📁 Estructura del Proyecto COSOLAR

## 🎯 Arquitectura General

Este proyecto está diseñado para ser **escalable** y **mantenible**, siguiendo las mejores prácticas de React + TypeScript + Firebase.

---

## 📂 Estructura de Carpetas

```
src/
├── components/          # Componentes reutilizables
│   ├── layout/         # Componentes de layout (Sidebar, Header, etc.)
│   ├── Sidebar.tsx     # Menú lateral de navegación
│   ├── Layout.tsx      # Layout principal
│   └── DarkModeToggle.tsx
│
├── pages/              # Páginas de la aplicación
│   ├── index.ts        # Exportaciones centralizadas
│   ├── LoginPage.tsx   # Página de inicio de sesión
│   ├── DashboardPage.tsx
│   ├── CotizacionesPage.tsx
│   ├── CotizacionDetailPage.tsx
│   ├── ClientesPage.tsx
│   ├── ProyectosPage.tsx
│   ├── ServiciosPage.tsx
│   ├── ReportesPage.tsx
│   ├── ConfiguracionPage.tsx
│   └── UnderConstructionPage.tsx  # Página placeholder
│
├── services/           # Lógica de negocio y API
│   ├── firestoreService.ts      # Operaciones generales de Firestore
│   ├── cotizacionesService.ts   # Servicio específico de cotizaciones
│   └── dataService.ts           # Servicio de datos combinados
│
├── contexts/           # Context API de React
│   └── AuthContext.tsx # Contexto de autenticación
│
├── types/              # Definiciones de TypeScript
│   └── auth.ts         # Tipos relacionados con autenticación
│
├── config/             # Configuración de la aplicación
│   └── branding.ts     # Configuración de marca (logo, dominio, etc.)
│
├── lib/                # Librerías y configuraciones externas
│   └── firebase.ts     # Configuración de Firebase
│
└── App.tsx             # Componente raíz con rutas
```

---

## 🗺️ Rutas de la Aplicación

### Rutas Públicas
- `/login` - Página de inicio de sesión

### Rutas Protegidas (requieren autenticación)
- `/` - Dashboard principal
- `/cotizaciones` - Lista de cotizaciones
- `/cotizaciones/:id` - Detalle de cotización
- `/clientes` - Gestión de clientes (en construcción)
- `/proyectos` - Gestión de proyectos (en construcción)
- `/servicios` - Catálogo de servicios (en construcción)
- `/reportes` - Reportes y análisis (en construcción)
- `/configuracion` - Configuración del sistema (en construcción)

---

## 🧩 Componentes Principales

### Layout Components
- **`MainLayout`**: Layout principal que envuelve todas las páginas protegidas
- **`Sidebar`**: Menú lateral de navegación con iconos modernos
- **`ProtectedRoute`**: HOC para proteger rutas que requieren autenticación

### Pages
- **`UnderConstructionPage`**: Componente reutilizable para páginas en desarrollo
- Cada página tiene su propio archivo para mejor organización

---

## 🔥 Servicios de Firebase

### `firestoreService.ts`
Operaciones generales de Firestore (CRUD básico)

### `cotizacionesService.ts`
Servicio especializado para cotizaciones:
- `getCotizaciones()` - Obtener todas las cotizaciones
- `getCotizacionById(id)` - Obtener una cotización específica
- `updateCotizacionEstado(id, estado)` - Actualizar estado
- `deleteCotizacion(id)` - Eliminar cotización
- `formatCotizacionDate()` - Formatear fechas
- `isToday()` - Verificar si es de hoy

### `dataService.ts`
Servicio para combinar datos de múltiples colecciones

---

## 🎨 Diseño y Estilos

### Tecnologías
- **TailwindCSS** - Framework CSS utility-first
- **Lucide React** - Iconos modernos SVG
- **Dark Mode** - Soporte completo para modo oscuro

### Paleta de Colores
- **Primary**: Azul (definido en `tailwind.config.js`)
- **Estados**:
  - 🟠 Pendiente - Naranja
  - 🔵 En Revisión - Azul
  - 🟢 Terminado - Verde

---

## 🔐 Autenticación

### Flujo de Autenticación
1. Usuario ingresa username (sin dominio)
2. Sistema concatena `@cosolar.com.co` desde config
3. Firebase Authentication valida credenciales
4. Se carga el perfil del usuario desde Firestore
5. Redirección al Dashboard

### Configuración Dinámica
El dominio de email y organizationId se configuran en `src/config/branding.ts`

---

## 📊 Colecciones de Firestore

### `users`
Perfiles de usuarios del sistema
```typescript
{
  email: string;
  displayName: string;
  organizationId: string;
  role: 'admin' | 'user' | 'viewer';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `cotizaciones`
Cotizaciones de clientes
```typescript
{
  clienteNombre: string;
  clienteEmail: string;
  clienteTelefono?: string;
  clienteDireccion?: string;
  potenciaRequerida?: number;
  tipoInstalacion?: string;
  presupuesto?: number;
  descripcion?: string;
  estado: 'pendiente' | 'en_revision' | 'terminado';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  organizationId?: string;
}
```

---

## 🚀 Próximas Funcionalidades

### En Desarrollo
- [ ] Gestión completa de Clientes
- [ ] Sistema de Proyectos
- [ ] Catálogo de Servicios
- [ ] Reportes y Analytics
- [ ] Configuración avanzada

### Planificado
- [ ] Sistema de notificaciones
- [ ] Chat interno
- [ ] Integración con WhatsApp
- [ ] Generación de PDFs
- [ ] Dashboard con gráficas
- [ ] Sistema de permisos granular

---

## 📝 Convenciones de Código

### Nombres de Archivos
- Componentes: `PascalCase.tsx`
- Servicios: `camelCase.ts`
- Tipos: `camelCase.ts`

### Estructura de Componentes
```typescript
// 1. Imports
import { useState } from 'react';

// 2. Types/Interfaces
interface Props {
  // ...
}

// 3. Component
export default function ComponentName({ props }: Props) {
  // 3.1 Hooks
  const [state, setState] = useState();
  
  // 3.2 Handlers
  const handleClick = () => {};
  
  // 3.3 Render
  return <div>...</div>;
}
```

### Servicios
- Siempre con try/catch
- Logs descriptivos con emojis
- Validaciones antes de operaciones
- Tipos estrictos de TypeScript

---

## 🛠️ Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Preview
npm run preview

# Lint
npm run lint
```

---

## 📚 Documentación Adicional

- `SOLUCION_LOGIN.md` - Guía de solución de problemas de login
- `CONFIGURACION_EMPRESA.md` - Configuración para nuevas empresas
- `README_LOGIN.md` - Documentación del sistema de login
- `AUTH_SETUP.md` - Configuración de autenticación
- `FIRESTORE_EXAMPLES.md` - Ejemplos de uso de Firestore

---

## 👥 Contribución

Para agregar nuevas funcionalidades:

1. Crear el servicio en `src/services/`
2. Crear la página en `src/pages/`
3. Agregar la ruta en `src/App.tsx`
4. Agregar el menú en `src/components/Sidebar.tsx`
5. Actualizar `src/pages/index.ts`
6. Documentar en este archivo

---

**Última actualización**: Noviembre 2024
**Versión**: 1.0.0
**Mantenedor**: Equipo COSOLAR
