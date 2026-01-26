// src/pages/CursosPage.tsx
import { BookOpen, Clock, Users, Award, Play, Star } from 'lucide-react';
import { useState } from 'react';

interface Curso {
  id: string;
  titulo: string;
  descripcion: string;
  duracion: string;
  nivel: 'Principiante' | 'Intermedio' | 'Avanzado';
  estudiantes: number;
  rating: number;
  imagen: string;
  instructor: string;
  precio: string;
  modulos: number;
}

const cursosData: Curso[] = [
  {
    id: '1',
    titulo: 'Fundamentos de Energía Solar Fotovoltaica',
    descripcion: 'Aprende los conceptos básicos de la energía solar, tipos de paneles, y componentes de un sistema fotovoltaico.',
    duracion: '8 horas',
    nivel: 'Principiante',
    estudiantes: 245,
    rating: 4.8,
    imagen: '🌞',
    instructor: 'Ing. Carlos Rodríguez',
    precio: '$150,000',
    modulos: 6
  },
  {
    id: '2',
    titulo: 'Instalación de Sistemas Solares Residenciales',
    descripcion: 'Curso práctico sobre instalación, configuración y mantenimiento de sistemas solares en viviendas.',
    duracion: '12 horas',
    nivel: 'Intermedio',
    estudiantes: 189,
    rating: 4.9,
    imagen: '🏠',
    instructor: 'Ing. María González',
    precio: '$250,000',
    modulos: 10
  },
  {
    id: '3',
    titulo: 'Dimensionamiento de Sistemas Fotovoltaicos',
    descripcion: 'Aprende a calcular y dimensionar correctamente sistemas fotovoltaicos para diferentes tipos de proyectos.',
    duracion: '10 horas',
    nivel: 'Intermedio',
    estudiantes: 156,
    rating: 4.7,
    imagen: '📐',
    instructor: 'Ing. Juan Pérez',
    precio: '$200,000',
    modulos: 8
  },
  {
    id: '4',
    titulo: 'Sistemas Solares Comerciales e Industriales',
    descripcion: 'Diseño e implementación de grandes proyectos solares para empresas e industrias.',
    duracion: '16 horas',
    nivel: 'Avanzado',
    estudiantes: 98,
    rating: 4.9,
    imagen: '🏭',
    instructor: 'Ing. Andrea Silva',
    precio: '$350,000',
    modulos: 12
  },
  {
    id: '5',
    titulo: 'Mantenimiento y Monitoreo de Sistemas Solares',
    descripcion: 'Técnicas de mantenimiento preventivo y correctivo, además de sistemas de monitoreo en tiempo real.',
    duracion: '6 horas',
    nivel: 'Intermedio',
    estudiantes: 312,
    rating: 4.6,
    imagen: '🔧',
    instructor: 'Téc. Roberto Martínez',
    precio: '$120,000',
    modulos: 5
  },
  {
    id: '6',
    titulo: 'Normativa y Regulación de Energía Solar',
    descripcion: 'Conoce las normativas, leyes y regulaciones vigentes para proyectos de energía solar en Colombia.',
    duracion: '5 horas',
    nivel: 'Principiante',
    estudiantes: 421,
    rating: 4.5,
    imagen: '📋',
    instructor: 'Abg. Laura Díaz',
    precio: '$100,000',
    modulos: 4
  }
];

export default function CursosPage() {
  const [filtroNivel, setFiltroNivel] = useState<string>('Todos');

  const cursosFiltrados = filtroNivel === 'Todos' 
    ? cursosData 
    : cursosData.filter(curso => curso.nivel === filtroNivel);

  const nivelColor = (nivel: string) => {
    switch(nivel) {
      case 'Principiante': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'Intermedio': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Avanzado': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return '';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-blue-100 to-blue-600 dark:from-gray-900 dark:via-blue-900 dark:to-blue-950 rounded-lg shadow-sm border border-blue-300 dark:border-blue-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <BookOpen className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Cursos de Energía Solar
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Amplía tus conocimientos en energía solar fotovoltaica
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{cursosData.length}</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Cursos Disponibles</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {cursosData.reduce((sum, curso) => sum + curso.estudiantes, 0)}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Estudiantes</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {cursosData.reduce((sum, curso) => sum + parseInt(curso.duracion), 0)}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Horas Totales</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Award className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">
                {(cursosData.reduce((sum, curso) => sum + curso.rating, 0) / cursosData.length).toFixed(1)}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Rating Promedio</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex gap-2 flex-wrap">
        {['Todos', 'Principiante', 'Intermedio', 'Avanzado'].map((nivel) => (
          <button
            key={nivel}
            onClick={() => setFiltroNivel(nivel)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              filtroNivel === nivel
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {nivel}
          </button>
        ))}
      </div>

      {/* Cursos Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cursosFiltrados.map((curso) => (
          <div key={curso.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-200 dark:border-slate-700 hover:shadow-xl transition-shadow">
            {/* Imagen */}
            <div className="h-48 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 flex items-center justify-center text-6xl">
              {curso.imagen}
            </div>

            {/* Contenido */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${nivelColor(curso.nivel)}`}>
                  {curso.nivel}
                </span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{curso.rating}</span>
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2 line-clamp-2">
                {curso.titulo}
              </h3>

              <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-3">
                {curso.descripcion}
              </p>

              {/* Metadatos */}
              <div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mb-4">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {curso.duracion}
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {curso.estudiantes}
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {curso.modulos} módulos
                </div>
              </div>

              {/* Instructor y Precio */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Instructor</p>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{curso.instructor}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{curso.precio}</p>
                </div>
              </div>

              {/* Botón */}
              <button className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2">
                <Play className="w-4 h-4" />
                Ver Curso
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
