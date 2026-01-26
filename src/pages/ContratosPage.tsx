// src/pages/ContratosPage.tsx
import { useState, useMemo } from 'react';
import {
  FileText,
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Plus,
  Calendar,
  User,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileSignature,
} from 'lucide-react';

interface Contrato {
  id: string;
  numero: string;
  cliente: string;
  proyecto: string;
  tipo: 'instalacion' | 'mantenimiento' | 'consultoria' | 'otro';
  estado: 'borrador' | 'pendiente_firma' | 'activo' | 'completado' | 'cancelado';
  fechaInicio: string;
  fechaFin: string;
  valor: number;
  valorPagado: number;
  descripcion: string;
  documento?: string;
}

export default function ContratosPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState<string>('todos');
  const [filterTipo, setFilterTipo] = useState<string>('todos');
  const [showFilters, setShowFilters] = useState(false);

  // Datos de ejemplo
  const contratos: Contrato[] = [
    {
      id: '1',
      numero: 'CTR-2024-001',
      cliente: 'Juan Pérez',
      proyecto: 'Instalación Sistema Solar 5kW',
      tipo: 'instalacion',
      estado: 'activo',
      fechaInicio: '2024-01-15',
      fechaFin: '2024-12-15',
      valor: 25000000,
      valorPagado: 15000000,
      descripcion: 'Instalación de sistema solar on-grid de 5kW con garantía de 10 años',
    },
    {
      id: '2',
      numero: 'CTR-2024-002',
      cliente: 'María García',
      proyecto: 'Mantenimiento Anual Paneles',
      tipo: 'mantenimiento',
      estado: 'pendiente_firma',
      fechaInicio: '2024-02-01',
      fechaFin: '2025-02-01',
      valor: 3000000,
      valorPagado: 0,
      descripcion: 'Mantenimiento preventivo y correctivo de sistema solar existente',
    },
    {
      id: '3',
      numero: 'CTR-2024-003',
      cliente: 'Empresa ABC S.A.S',
      proyecto: 'Sistema Industrial 50kW',
      tipo: 'instalacion',
      estado: 'completado',
      fechaInicio: '2023-06-01',
      fechaFin: '2024-06-01',
      valor: 150000000,
      valorPagado: 150000000,
      descripcion: 'Instalación de sistema solar industrial con monitoreo remoto',
    },
  ];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getEstadoBadge = (estado: string) => {
    const styles = {
      borrador: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
      pendiente_firma: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      activo: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      completado: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      cancelado: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    };

    const labels = {
      borrador: 'Borrador',
      pendiente_firma: 'Pendiente Firma',
      activo: 'Activo',
      completado: 'Completado',
      cancelado: 'Cancelado',
    };

    const icons = {
      borrador: Edit,
      pendiente_firma: FileSignature,
      activo: CheckCircle,
      completado: CheckCircle,
      cancelado: XCircle,
    };

    const Icon = icons[estado as keyof typeof icons];

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${styles[estado as keyof typeof styles]}`}>
        <Icon className="w-3 h-3" />
        {labels[estado as keyof typeof labels]}
      </span>
    );
  };

  const getTipoBadge = (tipo: string) => {
    const styles = {
      instalacion: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
      mantenimiento: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
      consultoria: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      otro: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
    };

    const labels = {
      instalacion: 'Instalación',
      mantenimiento: 'Mantenimiento',
      consultoria: 'Consultoría',
      otro: 'Otro',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[tipo as keyof typeof styles]}`}>
        {labels[tipo as keyof typeof labels]}
      </span>
    );
  };

  const getProgressPercentage = (contrato: Contrato) => {
    return Math.round((contrato.valorPagado / contrato.valor) * 100);
  };

  // Filtrar contratos
  const filteredContratos = useMemo(() => {
    return contratos.filter((contrato) => {
      if (searchTerm) {
        const search = searchTerm.toLowerCase();
        const matchesSearch =
          contrato.numero.toLowerCase().includes(search) ||
          contrato.cliente.toLowerCase().includes(search) ||
          contrato.proyecto.toLowerCase().includes(search);
        if (!matchesSearch) return false;
      }

      if (filterEstado !== 'todos' && contrato.estado !== filterEstado) {
        return false;
      }

      if (filterTipo !== 'todos' && contrato.tipo !== filterTipo) {
        return false;
      }

      return true;
    });
  }, [contratos, searchTerm, filterEstado, filterTipo]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterEstado('todos');
    setFilterTipo('todos');
  };

  const hasActiveFilters = searchTerm || filterEstado !== 'todos' || filterTipo !== 'todos';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-white via-emerald-100 to-emerald-600 dark:from-gray-900 dark:via-emerald-900 dark:to-emerald-950 rounded-lg shadow-sm border border-emerald-300 dark:border-emerald-600">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-lg bg-white/20 backdrop-blur-sm">
              <FileText className="w-6 h-6 text-gray-800 dark:text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                Contratos
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {filteredContratos.length} de {contratos.length} contratos
              </p>
            </div>
          </div>
          <button className="group flex items-center gap-2 px-5 py-2.5 bg-white/90 backdrop-blur-sm text-gray-800 rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1 border border-white/30 text-sm relative overflow-hidden hover:bg-gradient-to-r hover:from-emerald-50 hover:to-emerald-100 hover:border-emerald-300">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 group-hover:via-emerald-30/40"></span>
            <Plus className="w-4 h-4 transition-all duration-300 group-hover:rotate-90 group-hover:text-emerald-600" />
            <span className="relative z-10 transition-colors duration-300 group-hover:text-emerald-700">Nuevo Contrato</span>
          </button>
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por número, cliente o proyecto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              showFilters || hasActiveFilters
                ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
            }`}
          >
            <Filter className="w-5 h-5" />
            Filtros
            {hasActiveFilters && (
              <span className="ml-1 px-2 py-0.5 bg-emerald-600 text-white text-xs rounded-full">
                {[searchTerm, filterEstado !== 'todos', filterTipo !== 'todos'].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Estado
                </label>
                <select
                  value={filterEstado}
                  onChange={(e) => setFilterEstado(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todos">Todos los estados</option>
                  <option value="borrador">Borrador</option>
                  <option value="pendiente_firma">Pendiente Firma</option>
                  <option value="activo">Activo</option>
                  <option value="completado">Completado</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo
                </label>
                <select
                  value={filterTipo}
                  onChange={(e) => setFilterTipo(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="todos">Todos los tipos</option>
                  <option value="instalacion">Instalación</option>
                  <option value="mantenimiento">Mantenimiento</option>
                  <option value="consultoria">Consultoría</option>
                  <option value="otro">Otro</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <button
                  onClick={handleClearFilters}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lista de contratos */}
      <div className="space-y-4">
        {filteredContratos.map((contrato) => (
          <div
            key={contrato.id}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {contrato.numero}
                    </h3>
                    {getEstadoBadge(contrato.estado)}
                    {getTipoBadge(contrato.tipo)}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {contrato.proyecto}
                  </p>
                </div>
              </div>
            </div>

            {/* Contenido */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                {/* Cliente */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                    <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Cliente</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {contrato.cliente}
                    </p>
                  </div>
                </div>

                {/* Fechas */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Vigencia</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatDate(contrato.fechaInicio)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      hasta {formatDate(contrato.fechaFin)}
                    </p>
                  </div>
                </div>

                {/* Valor Total */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Valor Total</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(contrato.valor)}
                    </p>
                  </div>
                </div>

                {/* Pagado */}
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Pagado</p>
                    <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(contrato.valorPagado)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {getProgressPercentage(contrato)}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Barra de progreso */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Progreso de Pago
                  </span>
                  <span className="text-xs font-semibold text-gray-900 dark:text-white">
                    {getProgressPercentage(contrato)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${getProgressPercentage(contrato)}%` }}
                  ></div>
                </div>
              </div>

              {/* Descripción */}
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {contrato.descripcion}
              </p>
            </div>

            {/* Footer con acciones */}
            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex items-center justify-end gap-2 border-t border-gray-200 dark:border-gray-700">
              <button className="flex items-center gap-2 px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm font-medium">
                <Download className="w-4 h-4" />
                Descargar
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
                <Eye className="w-4 h-4" />
                Ver Detalle
              </button>
              <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                <Edit className="w-4 h-4" />
              </button>
              <button className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {contratos.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No hay contratos
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Comienza creando tu primer contrato
          </p>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
            <Plus className="w-4 h-4" />
            Nuevo Contrato
          </button>
        </div>
      )}

      {/* No results state */}
      {contratos.length > 0 && filteredContratos.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
          <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No se encontraron resultados
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Intenta ajustar los filtros de búsqueda
          </p>
          <button
            onClick={handleClearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <XCircle className="w-4 h-4" />
            Limpiar filtros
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
              Esta página está en desarrollo. Pronto podrás gestionar contratos completos con firma electrónica,
              seguimiento de pagos, renovaciones automáticas y generación de documentos legales.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
