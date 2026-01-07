# Reglas de Seguridad Firestore

## Productos y Categorías

Agregar estas reglas al archivo `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function: verificar si el usuario está autenticado
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function: verificar si el usuario es admin
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Reglas para productos
    match /products/{productId} {
      // Lectura: usuarios autenticados pueden leer productos activos
      // Admins pueden leer todos
      allow read: if isAuthenticated() && 
                     (resource.data.active == true || isAdmin());
      
      // Escritura: solo admins
      allow create, update, delete: if isAdmin();
    }
    
    // Reglas para categorías
    match /categories/{categoryId} {
      // Lectura: usuarios autenticados pueden leer categorías activas
      // Admins pueden leer todas
      allow read: if isAuthenticated() && 
                     (resource.data.active == true || isAdmin());
      
      // Escritura: solo admins
      allow create, update, delete: if isAdmin();
    }
    
    // Mantener otras reglas existentes...
  }
}
```

## Reglas de Storage

Agregar estas reglas al archivo `storage.rules`:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Helper function: verificar si el usuario es admin
    function isAdmin() {
      return request.auth != null && 
             firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Reglas para imágenes de productos
    match /products/{productId}/{fileName} {
      // Lectura: cualquier usuario autenticado
      allow read: if request.auth != null;
      
      // Escritura: solo admins
      allow write: if isAdmin();
      
      // Validaciones adicionales para escritura
      allow create: if isAdmin() &&
                       request.resource.size < 5 * 1024 * 1024 && // Max 5MB
                       request.resource.contentType.matches('image/.*');
      
      // Actualización y eliminación: solo admins
      allow update, delete: if isAdmin();
    }
    
    // Mantener otras reglas existentes...
  }
}
```

## Notas Importantes

1. **Autenticación Requerida**: Todas las operaciones requieren que el usuario esté autenticado.

2. **Control de Acceso por Rol**: 
   - Solo usuarios con rol `admin` pueden crear, editar y eliminar productos/categorías.
   - Usuarios regulares solo pueden ver productos y categorías activos.

3. **Validaciones de Storage**:
   - Tamaño máximo de imagen: 5MB
   - Solo se permiten archivos de tipo imagen
   - Solo admins pueden subir/eliminar imágenes

4. **Visibilidad**:
   - Productos/categorías inactivos solo son visibles para admins
   - Esto permite desactivar elementos sin eliminarlos

## Despliegue

Para desplegar las reglas:

```bash
# Firestore
firebase deploy --only firestore:rules

# Storage
firebase deploy --only storage

# Ambos
firebase deploy --only firestore:rules,storage
```
