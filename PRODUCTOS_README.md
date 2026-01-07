# Sistema de Productos y Categorías - Cosolar

## 📋 Descripción

Sistema completo de gestión de productos con categorías, imágenes en Firebase Storage y sincronización en tiempo real con Firestore.

## 🏗️ Arquitectura

```
src/
├── modules/
│   ├── products/
│   │   ├── components/
│   │   │   ├── ProductTable.tsx          # Tabla de productos
│   │   │   ├── ProductFilters.tsx        # Filtros de búsqueda
│   │   │   └── ProductFormModal.tsx      # Modal crear/editar
│   │   ├── hooks/
│   │   │   ├── useProducts.ts            # Hook para listar productos
│   │   │   └── useProductForm.ts         # Hook para CRUD
│   │   ├── pages/
│   │   │   └── ProductsPage.tsx          # Página principal
│   │   ├── types.ts                      # Tipos TypeScript
│   │   └── index.ts                      # Exports
│   │
│   └── categories/
│       ├── components/
│       │   ├── CategoryTable.tsx         # Tabla de categorías
│       │   └── CategoryFormModal.tsx     # Modal crear/editar
│       ├── hooks/
│       │   ├── useCategories.ts          # Hook para listar categorías
│       │   └── useCategoryForm.ts        # Hook para CRUD
│       ├── pages/
│       │   └── CategoriesPage.tsx        # Página principal
│       ├── types.ts                      # Tipos TypeScript
│       └── index.ts                      # Exports
│
└── services/
    ├── products.api.ts                   # API Firestore productos
    ├── categories.api.ts                 # API Firestore categorías
    └── storage.api.ts                    # API Firebase Storage

```

## 📦 Modelos de Datos

### Product
```typescript
interface Product {
  id: string;                    // ID generado manualmente
  name: string;                  // Nombre del producto
  description: string;           // Descripción
  price: number;                 // Precio en COP
  active: boolean;               // Estado activo/inactivo
  categoryIds: string[];         // IDs de categorías asignadas
  imageUrl: string | null;       // URL de descarga de la imagen
  imagePath: string | null;      // Ruta en Storage para eliminar
  createdAt: Timestamp;          // Fecha de creación
  updatedAt: Timestamp;          // Fecha de actualización
  searchKeywords?: string[];     // Keywords para búsqueda
}
```

### Category
```typescript
interface Category {
  id: string;                    // ID generado manualmente
  name: string;                  // Nombre de la categoría
  description?: string;          // Descripción opcional
  active: boolean;               // Estado activo/inactivo
  order?: number;                // Orden de visualización
  color?: string;                // Color en formato hex
  createdAt: Timestamp;          // Fecha de creación
  updatedAt: Timestamp;          // Fecha de actualización
}
```

## 🔥 Firebase

### Colecciones Firestore
- `products` - Almacena todos los productos
- `categories` - Almacena todas las categorías

### Storage
- Ruta de imágenes: `/products/{productId}/{uuid}.jpg`
- Tamaño máximo: 5MB
- Formatos: JPG, PNG, GIF, WebP

## 🎯 Funcionalidades

### Productos
- ✅ Crear producto con imagen
- ✅ Editar producto (actualiza imagen si se cambia)
- ✅ Eliminar producto (borra imagen automáticamente)
- ✅ Listar productos en tiempo real
- ✅ Filtrar por:
  - Texto (nombre/descripción)
  - Estado (activo/inactivo)
  - Categorías (multi-select)
- ✅ Asignar múltiples categorías
- ✅ Preview de imagen antes de subir
- ✅ Estados de carga y errores

### Categorías
- ✅ CRUD completo
- ✅ Asignar color personalizado
- ✅ Definir orden de visualización
- ✅ Activar/desactivar
- ✅ Listar en tiempo real

## 🚀 Uso

### Importar en tu aplicación

```typescript
// En App.tsx o tu router
import { ProductsPage } from './modules/products';
import { CategoriesPage } from './modules/categories';

// Agregar rutas
<Route path="/productos" element={<ProductsPage />} />
<Route path="/categorias" element={<CategoriesPage />} />
```

### Usar hooks en componentes personalizados

```typescript
import { useProducts } from './modules/products';
import { useCategories } from './modules/categories';

function MyComponent() {
  const { products, loading } = useProducts({
    searchText: '',
    active: true,
    categoryIds: []
  });
  
  const { categories } = useCategories(true); // solo activas
  
  return (
    // Tu UI
  );
}
```

### Usar APIs directamente

```typescript
import { createProduct, updateProduct, deleteProduct } from './services/products.api';
import { createCategory } from './services/categories.api';

// Crear producto
const productId = await createProduct({
  name: 'Panel Solar 450W',
  description: 'Panel de alta eficiencia',
  price: 850000,
  active: true,
  categoryIds: ['cat1', 'cat2'],
  image: fileObject
});

// Crear categoría
const categoryId = await createCategory({
  name: 'Paneles Solares',
  description: 'Paneles fotovoltaicos',
  active: true,
  order: 1,
  color: '#3B82F6'
});
```

## 🔐 Seguridad

### Firestore Rules
- Solo usuarios autenticados pueden leer
- Solo admins pueden crear/editar/eliminar
- Usuarios regulares solo ven productos/categorías activos

### Storage Rules
- Solo usuarios autenticados pueden leer imágenes
- Solo admins pueden subir/eliminar imágenes
- Validación de tamaño (max 5MB) y tipo (solo imágenes)

Ver `FIRESTORE_RULES.md` para las reglas completas.

## 📊 Índices Firestore

Índices necesarios para las consultas:

1. **products**: `active` + `createdAt`
2. **categories**: `active` + `order` + `name`

Ver `FIRESTORE_INDEXES.md` para configuración detallada.

## 🎨 UI/UX

- **Diseño**: Tailwind CSS con componentes modernos
- **Iconos**: Lucide React
- **Responsive**: Optimizado para móvil y desktop
- **Feedback**: Loading states, confirmaciones, mensajes de error
- **Tiempo real**: Actualizaciones automáticas sin recargar

## ⚠️ Consideraciones y Edge Cases

### Gestión de Imágenes
1. **Cambio de imagen**: Al editar, se elimina la imagen anterior automáticamente
2. **Eliminación de producto**: Se elimina la imagen de Storage
3. **Imágenes huérfanas**: Si falla la creación del producto, la imagen queda en Storage (considerar Cloud Function para limpieza)

### Categorías
1. **Eliminar categoría**: No valida si hay productos asignados (considerar agregar validación)
2. **Categorías inactivas**: Los productos mantienen la referencia pero no se muestran en filtros

### Performance
1. **Paginación**: No implementada (agregar si hay >100 productos)
2. **Lazy loading**: Imágenes se cargan bajo demanda
3. **Debounce**: Considerar agregar en búsqueda de texto

### Validaciones
1. **Precio**: Solo números positivos
2. **Imagen**: Max 5MB, solo imágenes
3. **Campos requeridos**: Nombre, descripción, precio

## 🔄 Sincronización en Tiempo Real

Todos los listados usan `onSnapshot` de Firestore:
- Los cambios se reflejan automáticamente
- No requiere recargar la página
- Múltiples usuarios ven los mismos datos en tiempo real

## 📝 Próximas Mejoras

- [ ] Paginación para grandes volúmenes
- [ ] Búsqueda avanzada con Algolia
- [ ] Importación masiva de productos (CSV/Excel)
- [ ] Historial de cambios
- [ ] Duplicar productos
- [ ] Variantes de productos (tallas, colores)
- [ ] Stock e inventario
- [ ] Precios por sucursal
- [ ] Descuentos y promociones
- [ ] Cloud Function para limpiar imágenes huérfanas

## 🐛 Troubleshooting

### Error: "Missing or insufficient permissions"
- Verifica que las reglas de Firestore estén desplegadas
- Confirma que el usuario tenga rol `admin`

### Error: "Index not found"
- Crea los índices necesarios (ver FIRESTORE_INDEXES.md)
- O haz clic en el enlace que Firebase proporciona en el error

### Imágenes no se cargan
- Verifica las reglas de Storage
- Confirma que `storageBucket` esté en `.env.local`
- Revisa la consola del navegador para errores CORS

### Búsqueda no funciona
- Verifica que `searchKeywords` se estén generando
- Los keywords se crean automáticamente al guardar

## 📞 Soporte

Para dudas o problemas, revisar:
1. Consola de Firebase (errores de reglas/índices)
2. Consola del navegador (errores de cliente)
3. Network tab (errores de red/CORS)
