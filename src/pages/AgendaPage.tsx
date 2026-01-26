// src/pages/AgendaPage.tsx
import { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  Plus,
  Search,
  Edit,
  Trash2,
  AlertCircle,
} from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  client: string;
  phone: string;
  email: string;
  status: 'pendiente' | 'confirmado' | 'completado' | 'cancelado';
  type: 'visita' | 'instalacion' | 'mantenimiento' | 'reunion' | 'otro';
}

export default function AgendaPage() {
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('week');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('todos');
  const [filterType, setFilterType] = useState<string>('todos');

  // Datos de ejemplo
  const events: Event[] = [
    {
      id: '1',
      title: 'Visita técnica - Sistema Solar',
      description: 'Evaluación de instalación de paneles solares',
      date: '2024-12-05',
      time: '09:00',
      location: 'Calle 123 #45-67, Bogotá',
      client: 'Juan Pérez',
      phone: '3001234567',
      email: 'juan@example.com',
      status: 'confirmado',
      type: 'visita',
    },
    {
      id: '2',
      title: 'Instalación Sistema On-Grid',
      description: 'Instalación de sistema solar de 5kW',
      date: '2024-12-05',
      time: '14:00',
      location: 'Carrera 45 #12-34, Medellín',
      client: 'María García',
      phone: '3109876543',
      email: 'maria@example.com',
      status: 'pendiente',
      type: 'instalacion',
    },
  ];

  const getStatusBadge = (status: string) => {
    const styles = {
      pendiente: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      confirmado: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      completado: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      cancelado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    };

    const labels = {
      pendiente: 'Pendiente',
      confirmado: 'Confirmado',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      visita: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      instalacion: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      mantenimiento: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      reunion: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      otro: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };

    const labels = {
      visita: 'Visita',
      instalacion: 'Instalación',
      mantenimiento: 'Mantenimiento',
      reunion: 'Reunión',
      otro: 'Otro',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[type as keyof typeof styles]}`}>
        {labels[type as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-indigo-100 to-indigo-600 dark:from-gray-900 dark:via-indigo-900 dark:to-indigo-950 rounded-lg shadow-sm border border-indigo-300 dark:border-indigo-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <Calendar className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Agenda
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Gestiona tus citas y eventos
              </p>
            </div>
          </div>
          <button className="group flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-sm text-gray-800 rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 border border-white/30 text-sm relative overflow-hidden hover:bg-gradient-to-r hover:from-indigo-50 hover:to-indigo-100 hover:border-indigo-300">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 group-hover:via-indigo-30/40"></span>
            <Plus className="w-4 h-4 transition-all duration-300 group-hover:rotate-90 group-hover:text-indigo-600" />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-indigo-700">Nueva Cita</span>
          </button>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar eventos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Filtro de Estado */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="todos">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="confirmado">Confirmado</option>
            <option value="completado">Completado</option>
            <option value="cancelado">Cancelado</option>
          </select>

          {/* Filtro de Tipo */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="todos">Todos los tipos</option>
            <option value="visita">Visita</option>
            <option value="instalacion">Instalación</option>
            <option value="mantenimiento">Mantenimiento</option>
            <option value="reunion">Reunión</option>
            <option value="otro">Otro</option>
          </select>

          {/* Vista */}
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('day')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'day'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Día
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'week'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Semana
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'month'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Mes
            </button>
          </div>
        </div>
      </div>

      {/* Lista de eventos */}
      <div className="space-y-4">
        {events.map((event) => (
          <div
            key={event.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {event.title}
                    </h3>
                    {getStatusBadge(event.status)}
                    {getTypeBadge(event.type)}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {event.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Fecha y Hora */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Fecha y Hora</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {new Date(event.date).toLocaleDateString('es-CO')}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{event.time}</p>
                  </div>
                </div>

                {/* Ubicación */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Ubicación</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {event.location}
                    </p>
                  </div>
                </div>

                {/* Cliente */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <User className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Cliente</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {event.client}
                    </p>
                  </div>
                </div>

                {/* Contacto */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <Phone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Contacto</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {event.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {events.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No hay eventos programados
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Comienza agregando tu primera cita
          </p>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
            <Plus className="w-4 h-4" />
            Nueva Cita
          </button>
        </div>
      )}

      {/* Construcción notice */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200 mb-1">
              Módulo en Construcción
            </h4>
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              Esta página está en desarrollo. Pronto podrás gestionar tu agenda completa con calendario interactivo,
              recordatorios automáticos y sincronización con Google Calendar.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
