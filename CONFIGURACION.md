# ⚙️ Módulo de Configuración

Sistema de configuración modular para COSOLAR con gestión de sucursales y preparado para futuras opciones.

## 🎯 Características

### ✅ Implementado

- **Sistema de Tabs**: Navegación organizada por categorías
- **Gestión de Sucursales**: CRUD completo de sucursales
- **Diseño Modular**: Fácil agregar nuevas secciones
- **Búsqueda y Filtros**: En todas las secciones
- **Estadísticas**: Métricas en tiempo real
- **Responsive**: Diseño adaptable a todos los dispositivos

### 🚧 Próximamente

- Configuración General
- Notificaciones
- Apariencia
- Seguridad
- Gestión de Datos

## 📋 Secciones Disponibles

### 1. Sucursales 🏢

Gestión completa de sucursales de la organización.

#### Estructura de Sucursal

```typescript
interface Branch {
  id: string;
  name: string;              // Nombre de la sucursal
  code: string;              // Código único (ej: MED-01)
  address: string;           // Dirección completa
  city: string;              // Ciudad
  department: string;        // Departamento/Estado
  country: string;           // País
  phone: string;             // Teléfono
  email: string;             // Email de contacto
  manager?: string;          // Encargado
  status: 'active' | 'inactive';
  
  // Metadata
  organizationId: string;
  createdAt: Timestamp;
  createdBy: string;
  updatedAt: Timestamp;
  updatedBy: string;
}
```

#### Funcionalidades

✅ **Crear Sucursal**
- Formulario completo con validación
- Código único en mayúsculas
- Campos requeridos marcados

✅ **Editar Sucursal**
- Actualizar información
- Cambiar encargado
- Modificar datos de contacto

✅ **Activar/Desactivar**
- Soft delete
- Mantiene histórico
- Reversible

✅ **Eliminar**
- Eliminación permanente
- Confirmación requerida
- No reversible

✅ **Búsqueda**
- Por nombre
- Por código
- Por ciudad
- Por departamento

#### Estadísticas

- **Total**: Todas las sucursales
- **Activas**: Sucursales operativas
- **Inactivas**: Sucursales desactivadas

### 2. General ⚙️

*Próximamente*

Configuración general del sistema:
- Nombre de la organización
- Logo y branding
- Información de contacto
- Zona horaria
- Idioma
- Moneda

### 3. Notificaciones 🔔

*Próximamente*

Preferencias de notificaciones:
- Email
- Push notifications
- SMS
- Webhooks
- Frecuencia
- Tipos de eventos

### 4. Apariencia 🎨

*Próximamente*

Personalización visual:
- Tema (claro/oscuro)
- Colores primarios
- Logo personalizado
- Favicon
- Fuentes
- Layout

### 5. Seguridad 🔒

*Próximamente*

Configuración de seguridad:
- Políticas de contraseña
- Autenticación de dos factores
- Sesiones
- IP whitelist
- Logs de auditoría
- Backup automático

### 6. Datos 💾

*Próximamente*

Gestión de datos:
- Importar datos (CSV, Excel)
- Exportar datos
- Backup manual
- Restaurar datos
- Limpiar datos antiguos
- Migración

## 🚀 Uso

### Acceder a Configuración

1. Ir a **Configuración** en el menú lateral
2. Seleccionar la pestaña deseada
3. Realizar cambios
4. Guardar

### Gestionar Sucursales

#### Crear Nueva Sucursal

1. Click en **Configuración** → **Sucursales**
2. Click en **Nueva Sucursal**
3. Llenar formulario:
   - **Nombre** * (ej: Sede Principal)
   - **Código** * (ej: MED-01)
   - **Dirección** * (ej: Calle 10 # 20-30)
   - **Ciudad** * (ej: Medellín)
   - **Departamento** * (ej: Antioquia)
   - **Teléfono** * (ej: +57 300 123 4567)
   - **Email** * (ej: medellin@cosolar.com.co)
   - **Encargado** (ej: Juan Pérez)
4. Click en **Crear Sucursal**

#### Editar Sucursal

1. En la tarjeta de la sucursal, click en **Editar** (icono lápiz)
2. Modificar campos necesarios
3. Click en **Guardar Cambios**

#### Activar/Desactivar Sucursal

- Click en el icono de **Power** para cambiar estado
- Las sucursales inactivas se marcan visualmente

#### Eliminar Sucursal

1. Click en **Eliminar** (icono papelera)
2. Confirmar acción

**⚠️ Advertencia**: Esta acción es permanente.

## 📁 Estructura de Archivos

```
src/
├── types/
│   └── branch.ts                        # Tipos de sucursales
├── services/
│   └── branchesService.ts              # CRUD de sucursales
├── components/
│   └── config/
│       ├── BranchesSection.tsx         # Sección principal
│       ├── BranchesTable.tsx           # Vista de tarjetas
│       └── BranchModal.tsx             # Modal crear/editar
└── pages/
    └── ConfiguracionPage.tsx           # Página con tabs
```

## 🛠️ Servicios Disponibles

### `branchesService.ts`

```typescript
// Obtener sucursales
getBranches(organizationId: string): Promise<Branch[]>

// Obtener sucursal por ID
getBranchById(branchId: string): Promise<Branch | null>

// Crear sucursal
createBranch(data: CreateBranchInput, organizationId: string, createdBy: string): Promise<string>

// Actualizar sucursal
updateBranch(branchId: string, data: UpdateBranchInput, updatedBy: string): Promise<void>

// Desactivar sucursal
deactivateBranch(branchId: string, updatedBy: string): Promise<void>

// Activar sucursal
activateBranch(branchId: string, updatedBy: string): Promise<void>

// Eliminar sucursal
deleteBranch(branchId: string): Promise<void>
```

## 🎨 Componentes

### `BranchesSection`

Componente principal que maneja:
- Estado de sucursales
- Búsqueda y filtros
- Estadísticas
- Modales
- Acciones CRUD

### `BranchesTable`

Vista de tarjetas con:
- Diseño responsive (1-3 columnas)
- Información completa
- Badges de estado
- Acciones rápidas
- Estado de carga

### `BranchModal`

Modal para crear/editar con:
- Formulario completo
- Validación
- Campos requeridos
- Manejo de errores
- Modo crear/editar

## 🔧 Agregar Nueva Sección

Para agregar una nueva sección de configuración:

### 1. Crear el tipo en `ConfiguracionPage.tsx`

```typescript
type ConfigTab = 'branches' | 'general' | 'nueva-seccion';
```

### 2. Agregar tab en el array

```typescript
const tabs: TabConfig[] = [
  // ... tabs existentes
  {
    id: 'nueva-seccion',
    label: 'Nueva Sección',
    icon: IconComponent,
    description: 'Descripción de la sección',
  },
];
```

### 3. Crear componente de la sección

```typescript
// src/components/config/NuevaSeccion.tsx
export default function NuevaSeccion() {
  return (
    <div>
      {/* Contenido de la sección */}
    </div>
  );
}
```

### 4. Agregar al switch

```typescript
const renderTabContent = () => {
  switch (activeTab) {
    // ... casos existentes
    case 'nueva-seccion':
      return <NuevaSeccion />;
  }
};
```

## 🔒 Seguridad

### Reglas de Firestore Recomendadas

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /branches/{branchId} {
      // Leer: Usuarios autenticados
      allow read: if request.auth != null;
      
      // Crear/Actualizar/Eliminar: Solo administradores
      allow create, update, delete: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'administrador';
    }
  }
}
```

## 📊 Mejores Prácticas

### Códigos de Sucursales

- Usar formato: `CIUDAD-NUMERO` (ej: MED-01, BOG-01)
- Siempre en mayúsculas
- Máximo 10 caracteres
- Únicos por organización

### Nombres de Sucursales

- Descriptivos y claros
- Incluir ubicación si hay múltiples en la misma ciudad
- Ejemplos:
  - "Sede Principal Medellín"
  - "Sucursal Norte Bogotá"
  - "Centro de Distribución Cali"

### Gestión de Estados

- **Activa**: Sucursal operativa
- **Inactiva**: Temporalmente cerrada o en mantenimiento
- No eliminar sucursales con histórico de operaciones

## 🎯 Roadmap

### Corto Plazo (1-2 meses)

- [ ] Configuración General
- [ ] Notificaciones por email
- [ ] Personalización de tema

### Mediano Plazo (3-6 meses)

- [ ] Importar/Exportar datos
- [ ] Backup automático
- [ ] Logs de auditoría
- [ ] Autenticación de dos factores

### Largo Plazo (6+ meses)

- [ ] Webhooks
- [ ] API pública
- [ ] Integraciones con terceros
- [ ] Multi-idioma
- [ ] Multi-moneda

## 🐛 Solución de Problemas

### No se cargan las sucursales

1. Verificar conexión a Firestore
2. Revisar permisos en Firestore Rules
3. Verificar organizationId en la consulta
4. Revisar consola del navegador

### Error al crear sucursal

1. Verificar que todos los campos requeridos estén llenos
2. Verificar que el código no esté duplicado
3. Revisar permisos del usuario
4. Verificar formato de email y teléfono

### No aparecen los tabs

1. Verificar que el componente esté importado
2. Revisar errores en consola
3. Verificar que el estado de tabs esté inicializado

## 📞 Soporte

Para soporte técnico, contacta a: cto@cosolar.com.co

---

**Desarrollado para COSOLAR** ☀️
