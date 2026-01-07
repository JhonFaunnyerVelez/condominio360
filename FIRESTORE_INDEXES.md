# Índices Firestore Necesarios

## Índices Compuestos

Los siguientes índices compuestos son necesarios para las consultas de productos y categorías.

### Productos

1. **Filtro por estado activo + ordenamiento por fecha**
   - Colección: `products`
   - Campos:
     - `active` (Ascending)
     - `createdAt` (Descending)

2. **Búsqueda por keywords + estado activo**
   - Colección: `products`
   - Campos:
     - `searchKeywords` (Array-contains)
     - `active` (Ascending)
     - `createdAt` (Descending)

### Categorías

1. **Filtro por estado activo + ordenamiento**
   - Colección: `categories`
   - Campos:
     - `active` (Ascending)
     - `order` (Ascending)
     - `name` (Ascending)

## Archivo firestore.indexes.json

Agregar estos índices al archivo `firestore.indexes.json`:

```json
{
  "indexes": [
    {
      "collectionGroup": "products",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "active",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "createdAt",
          "order": "DESCENDING"
        }
      ]
    },
    {
      "collectionGroup": "categories",
      "queryScope": "COLLECTION",
      "fields": [
        {
          "fieldPath": "active",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "order",
          "order": "ASCENDING"
        },
        {
          "fieldPath": "name",
          "order": "ASCENDING"
        }
      ]
    }
  ],
  "fieldOverrides": []
}
```

## Creación Automática de Índices

Firebase Firestore puede crear índices automáticamente cuando detecta una consulta que los necesita:

1. Ejecuta la aplicación y navega a las páginas de productos/categorías
2. Abre la consola del navegador
3. Si ves errores sobre índices faltantes, Firebase te dará un enlace directo
4. Haz clic en el enlace para crear el índice automáticamente

## Despliegue Manual

Para desplegar los índices manualmente:

```bash
firebase deploy --only firestore:indexes
```

## Verificación

Para verificar que los índices están creados:

1. Ve a Firebase Console
2. Firestore Database → Indexes
3. Verifica que todos los índices estén en estado "Enabled"

## Notas

- Los índices pueden tardar varios minutos en crearse
- Los índices de campo único se crean automáticamente
- Solo necesitas crear índices compuestos manualmente
- Si una consulta falla por falta de índice, Firebase te dará el enlace exacto para crearlo
