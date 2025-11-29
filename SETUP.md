# 🚀 Configuración del Portal COSOLAR

## 📋 Requisitos Previos
- Node.js 18+ instalado
- Cuenta de Firebase configurada

## 🔧 Pasos de Instalación

### 1. Instalar Dependencias
```bash
npm install
```

### 2. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```env
VITE_FIREBASE_API_KEY="AIzaSyCfKizo20jNYnJbPsNsmE3c9unMKKuQTGQ"
VITE_FIREBASE_AUTH_DOMAIN="core-cosolar.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="core-cosolar"
VITE_FIREBASE_STORAGE_BUCKET="core-cosolar.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="17751133450"
VITE_FIREBASE_APP_ID="1:17751133450:web:a264bfdf03d39f15567ef3"
VITE_FIREBASE_MEASUREMENT_ID="G-06CHGCT0PD"
```

**Nota:** Puedes copiar el archivo `.env.example` y renombrarlo a `.env.local`

### 3. Iniciar el Servidor de Desarrollo
```bash
npm run dev
```

El portal estará disponible en `http://localhost:5173`

## 🎨 Personalización por Cliente

Para adaptar este portal a otro cliente, solo necesitas modificar:

### 1. Archivo de Branding (`src/config/branding.ts`)
```typescript
export const APP_CONFIG = {
  clientName: "NOMBRE_DEL_CLIENTE",
  logoPath: "/images/logo-cliente.svg",
  supportEmail: "soporte@cliente.com",
  portalTitle: "Panel Administrativo | CLIENTE",
};
```

### 2. Logo del Cliente
- Reemplaza el archivo `public/images/cosolar-logo.svg` con el logo del nuevo cliente
- Mantén el mismo nombre o actualiza la ruta en `branding.ts`

### 3. Variables de Entorno
- Actualiza el archivo `.env.local` con las credenciales de Firebase del nuevo cliente

### 4. Colores (Opcional)
- Modifica `tailwind.config.js` para ajustar la paleta de colores si es necesario

## 📁 Estructura del Proyecto

```
core/
├── public/
│   └── images/
│       └── cosolar-logo.svg      # Logo del cliente
├── src/
│   ├── components/
│   │   ├── Layout.tsx            # Layout principal con sidebar
│   │   └── Sidebar.tsx           # Menú lateral colapsable
│   ├── config/
│   │   └── branding.ts           # ⭐ Configuración del cliente
│   ├── contexts/
│   │   └── AuthContext.tsx       # Contexto de autenticación
│   ├── lib/
│   │   └── firebase.ts           # Configuración de Firebase
│   ├── pages/
│   │   ├── LoginPage.tsx         # Página de inicio de sesión
│   │   └── DashboardPage.tsx     # Dashboard principal
│   ├── App.tsx                   # Componente principal
│   ├── main.tsx                  # Punto de entrada
│   └── index.css                 # Estilos globales
├── .env.local                    # ⭐ Variables de entorno (crear)
├── .env.example                  # Plantilla de variables
├── tailwind.config.js            # Configuración de Tailwind
└── package.json                  # Dependencias del proyecto
```

## 🔐 Autenticación

El portal usa Firebase Authentication. Para crear usuarios:

1. Ve a la consola de Firebase: https://console.firebase.google.com
2. Selecciona tu proyecto (core-cosolar)
3. Ve a Authentication > Users
4. Haz clic en "Add user" y crea las credenciales

## 🎯 Características

- ✅ Autenticación con Firebase
- ✅ Sidebar colapsable
- ✅ Diseño responsive
- ✅ Modo oscuro (preparado)
- ✅ Paleta de colores neutral (blanco/gris)
- ✅ Fácil personalización por cliente

## 🛠️ Comandos Disponibles

```bash
npm run dev      # Iniciar servidor de desarrollo
npm run build    # Compilar para producción
npm run preview  # Vista previa de la compilación
npm run lint     # Ejecutar linter
```

## 📞 Soporte

Para problemas o consultas, contacta a: soporte@cosolar.com
