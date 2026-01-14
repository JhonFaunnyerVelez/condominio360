# ☀️ COSOLAR - Portal de Gestión Solar

Portal web moderno para la gestión de cotizaciones, proyectos y clientes de sistemas solares fotovoltaicos.

## 🚀 Tecnologías

- **Frontend:** React 19 + TypeScript + Vite
- **Estilos:** TailwindCSS + Dark Mode
- **Backend:** Firebase (Authentication + Firestore)
- **Iconos:** Lucide React
- **Routing:** React Router v7
- **Deploy:** Firebase Hosting

## ✨ Características

- ✅ Sistema de autenticación con Firebase
- ✅ Gestión completa de cotizaciones solares
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Dark mode integrado
- ✅ Diseño responsive y moderno
- ✅ Multi-tenancy (soporte para múltiples organizaciones)
- ✅ Integración con WhatsApp
- ✅ Visualización de facturas PDF
- ✅ Paginación de datos
- ✅ Módulos escalables

## 📦 Instalación

```bash
# Clonar repositorio
git clone https://github.com/TU_USUARIO/cosolar-portal.git
cd cosolar-portal

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Firebase

# Iniciar en desarrollo
npm run dev
```

## 🔧 Scripts Disponibles

```bash
npm run dev      # Servidor de desarrollo
npm run build    # Build para producción
npm run preview  # Preview del build
npm run lint     # Linter
```

## 🌍 Despliegue en Firebase Hosting

**Despliegue rápido:**

```bash
# Build del proyecto
npm run build

# Deploy a Firebase
firebase deploy --only hosting
```
 gsutil cors set cors.json gs://core-cosolar.firebasestorage.app
 gsutil cors get gs://core-cosolar.firebasestorage.app


**URL de producción:** https://core-cosolar.web.app

## 📁 Estructura del Proyecto

```
src/
├── components/       # Componentes reutilizables
│   ├── layout/      # Layouts y navegación
│   └── Sidebar.tsx  # Menú lateral
├── pages/           # Páginas de la aplicación
├── services/        # Servicios y API
├── contexts/        # React Context
├── types/           # Tipos TypeScript
├── config/          # Configuración
└── lib/             # Librerías (Firebase)
```

## 🔐 Variables de Entorno

Crear archivo `.env` con:

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto_id
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

## 📚 Documentación

- [Estructura del Proyecto](./ESTRUCTURA_PROYECTO.md)
- [Configuración de Empresa](./CONFIGURACION_EMPRESA.md)
- [Solución de Login](./SOLUCION_LOGIN.md)

## 🎨 Módulos Disponibles

- ✅ **Dashboard** - Vista general y estadísticas
- ✅ **Cotizaciones** - Gestión completa de cotizaciones solares
- 🚧 **Clientes** - Gestión de clientes (en desarrollo)
- 🚧 **Proyectos** - Seguimiento de proyectos (en desarrollo)
- 🚧 **Servicios** - Catálogo de servicios (en desarrollo)
- 🚧 **Productos** - Inventario de productos (en desarrollo)
- 🚧 **Cuadrillas** - Gestión de equipos (en desarrollo)
- 🚧 **Reportes** - Analytics y reportes (en desarrollo)
- 🚧 **Configuración** - Ajustes del sistema (en desarrollo)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Proyecto privado - COSOLAR © 2024

## 🆘 Soporte

Para soporte técnico, contacta a: soporte@cosolar.com.co

---

**Desarrollado con ❤️ para COSOLAR**
