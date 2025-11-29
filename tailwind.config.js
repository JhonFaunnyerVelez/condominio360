/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // Habilitar el modo oscuro basado en la clase 'dark' en el elemento raíz (<html>)
  darkMode: 'class', 
  theme: {
    extend: {
      colors: {
        // 💡 Colores de Acento (Uso Mínimo y Genérico)
        // Por ahora, usamos un gris muy oscuro y un gris medio como placeholders.
        primary: '#1F2937',    // Gris Oscuro/Casi Negro (Ideal para texto principal y fondos de elementos clave)
        secondary: '#9CA3AF',  // Gris Medio/Claro (Para acentos sutiles o líneas divisorias)
        'primary-light': '#4B5563', // Un gris intermedio para estados hover

        // 🎨 Paleta de Fondos (Basada en Grises para profesionalismo)
        background: {
          DEFAULT: '#F9FAFB',  // Fondo base de la aplicación (Gris muy, muy claro - casi blanco)
          dark: '#111827',     // Fondo base de la aplicación en modo oscuro (Gray 900)
        },
        paper: {
          DEFAULT: '#FFFFFF',  // Tarjetas, modales, y elementos elevados (Blanco puro)
          subtle: '#F3F4F6',   // Gris muy claro para secciones sutiles (Gray 100)
          'dark': '#1F2937',   // Tarjetas en modo oscuro
        },

        // Colores funcionales (Status)
        success: '#10B981', 
        warning: '#FBBF24', 
        danger: '#F87171',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
