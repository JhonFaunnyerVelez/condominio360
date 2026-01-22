import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAllLeadsAndQuotes, formatDate, getClientName, type LeadOrQuote } from '../services/dataService';
import { TrendingUp, Users, FileText, Clock, Calendar, UserCheck, Target, Activity, ChevronDown, ChevronUp, ChevronRight, Filter, X, Award, CheckCircle } from 'lucide-react';
import { subscribeCotizaciones } from '../services/cotizacionesService';
import { subscribeToManualQuotations } from '../services/manualQuotations.api';
import { subscribeToProductQuotations } from '../services/productQuotations.api';
import { getUsers } from '../services/usersService';
import { getRecentLogs } from '../services/logService';
import type { Cotizacion } from '../types/cotizacion';
import type { ManualQuotation } from '../types/manualQuotation';
import type { ProductQuotation } from '../types/productQuotation';
import type { User } from '../types/user';
import type { SystemLog } from '../types/log';

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<LeadOrQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Estados para cotizaciones
  const [webQuotations, setWebQuotations] = useState<Cotizacion[]>([]);
  const [manualQuotations, setManualQuotations] = useState<ManualQuotation[]>([]);
  const [productQuotations, setProductQuotations] = useState<ProductQuotation[]>([]);
  const [userStats, setUserStats] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [recentLogs, setRecentLogs] = useState<SystemLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<SystemLog[]>([]);
  
  // Estados para filtros de logs
  const [logDateFilter, setLogDateFilter] = useState<'24h' | '7d' | '30d' | 'all'>('24h');
  const [logUserFilter, setLogUserFilter] = useState<string>('all');
  const [showLogFilters, setShowLogFilters] = useState(true);
  const [expandedLogs, setExpandedLogs] = useState<Set<string>>(new Set());
  
  // Estados para rango de fechas personalizado
  const [logStartDate, setLogStartDate] = useState<string | null>(null);
  const [logEndDate, setLogEndDate] = useState<string | null>(null);

  // Función para toggle de expansión de logs
  const toggleLogExpansion = (logId: string) => {
    const newExpanded = new Set(expandedLogs);
    if (newExpanded.has(logId)) {
      newExpanded.delete(logId);
    } else {
      newExpanded.add(logId);
    }
    setExpandedLogs(newExpanded);
  };

  // Función para formatear acciones de logs
  const formatLogAction = (action: string): { text: string; color: string; bgColor: string } => {
    switch (action) {
      case 'CREATE':
        return {
          text: 'Creó',
          color: 'text-green-700 dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20'
        };
      case 'UPDATE':
        return {
          text: 'Actualizó',
          color: 'text-blue-700 dark:text-blue-400',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        };
      case 'DELETE':
        return {
          text: 'Eliminó',
          color: 'text-red-700 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20'
        };
      case 'LOGIN':
        return {
          text: 'Inició sesión',
          color: 'text-purple-700 dark:text-purple-400',
          bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        };
      default:
        return {
          text: action,
          color: 'text-gray-700 dark:text-gray-400',
          bgColor: 'bg-gray-50 dark:bg-gray-900/20'
        };
    }
  };

  // Función para cargar logs con filtros desde la base de datos
  const loadFilteredLogs = useCallback(async () => {
    if (!user?.organizationId) return;
    
    try {
      setLoading(true);
      
      // Preparar opciones de filtro
      const options: any = {};
      
      // Agregar filtro de usuario
      if (logUserFilter && logUserFilter !== 'all') {
        options.userId = logUserFilter;
      }
      
      // Agregar filtros de fecha
      if (logStartDate || logEndDate) {
        // Si hay rango personalizado, usar ese
        if (logStartDate) {
          options.startDate = new Date(logStartDate);
        }
        if (logEndDate) {
          const endDate = new Date(logEndDate);
          endDate.setHours(23, 59, 59, 999);
          options.endDate = endDate;
        }
        // Para rangos personalizados, usar un límite razonable
        options.limitCount = 1000;
      } else if (logDateFilter !== 'all') {
        // Usar botones rápidos si no hay rango personalizado
        const now = new Date();
        const hoursMap = {
          '24h': 24,
          '7d': 24 * 7,
          '30d': 24 * 30,
        };
        const hours = hoursMap[logDateFilter];
        options.startDate = new Date(now.getTime() - hours * 60 * 60 * 1000);
        
        // Ajustar límite según el período
        if (logDateFilter === '24h') {
          options.limitCount = 200; // Límite generoso para 24 horas
        } else if (logDateFilter === '7d') {
          options.limitCount = 500; // Límite para 7 días
        } else if (logDateFilter === '30d') {
          options.limitCount = 1000; // Límite para 30 días
        }
      } else {
        // Si es "Todo", usar un límite mayor
        options.limitCount = 1000;
      }
      
      // Cargar logs con filtros desde la base de datos
      const logs = await getRecentLogs(user.organizationId, options);
      setRecentLogs(logs);
      setFilteredLogs(logs); // Ya vienen filtrados de la BD
    } catch (error) {
      console.error('Error al cargar logs filtrados:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.organizationId, logUserFilter, logStartDate, logEndDate, logDateFilter]);

  // Cargar logs cuando cambien los filtros
  useEffect(() => {
    loadFilteredLogs();
  }, [loadFilteredLogs]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.organizationId) {
        console.log('⏳ Esperando organizationId...');
        return;
      }

      try {
        setLoading(true);
        setError(null);
        console.log('🔄 Cargando datos para organización:', user.organizationId);

        // Cargar todos los usuarios de la organización
        const users = await getUsers(user.organizationId);
        setAllUsers(users);

        // Cargar logs recientes con filtros
        const logs = await getRecentLogs(user.organizationId, {
          limitCount: 100
        });
        setRecentLogs(logs);

        // Cargar datos de leads y quotes
        const result = await getAllLeadsAndQuotes(user.organizationId);
        setData(result);

        // Cargar cotizaciones web
        const unsubscribeWeb = subscribeCotizaciones(
          (items: Cotizacion[]) => {
            setWebQuotations(items);
          },
          (error: Error) => {
            console.error('Error en cotizaciones web:', error);
          }
        );

        // Cargar cotizaciones manuales (TODAS, sin filtro)
        const unsubscribeManual = subscribeToManualQuotations(
          (items: ManualQuotation[]) => {
            setManualQuotations(items);
          }
          // Sin filtro para cargar todas las cotizaciones
        );

        // Cargar cotizaciones de productos
        const unsubscribeProduct = subscribeToProductQuotations(
          (items: ProductQuotation[]) => {
            setProductQuotations(items);
          },
          user.organizationId
        );

        console.log('✅ Datos cargados exitosamente:', result.length, 'registros');
        
        return () => {
          unsubscribeWeb();
          unsubscribeManual();
          unsubscribeProduct();
        };
      } catch (err) {
        console.error('❌ Error al cargar datos:', err);
        setError('Error al cargar los datos. Por favor, intenta de nuevo.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.organizationId]);

  // Calcular estadísticas combinadas de cotizaciones (solo mes actual)
  const quotationStats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Obtener primer día del mes actual
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    // Estadísticas de cotizaciones manuales (proyectos) - solo mes actual
    const manualQuotationsThisMonth = manualQuotations.filter(q => {
      const date = q.createdAt.toDate();
      return date >= firstDayOfMonth;
    });
    
    const manualTotal = manualQuotationsThisMonth.length;
    const manualSinTerminar = manualQuotationsThisMonth.filter(q => q.status === 'sin_terminar').length;
    const manualFinalizadas = manualQuotationsThisMonth.filter(q => q.status === 'finalizada').length;
    const manualAprobadas = manualQuotationsThisMonth.filter(q => q.status === 'aprobada').length;
    const manualHoy = manualQuotationsThisMonth.filter(q => {
      const date = q.createdAt.toDate();
      return date >= today;
    }).length;

    // Estadísticas de cotizaciones de productos - solo mes actual
    const productQuotationsThisMonth = productQuotations.filter(q => {
      const date = q.createdAt.toDate();
      return date >= firstDayOfMonth;
    });
    
    const productTotal = productQuotationsThisMonth.length;
    const productSinTerminar = productQuotationsThisMonth.filter(q => q.status === 'sin_terminar').length;
    const productFinalizadas = productQuotationsThisMonth.filter(q => q.status === 'finalizada').length;
    const productHoy = productQuotationsThisMonth.filter(q => {
      const date = q.createdAt.toDate();
      return date >= today;
    }).length;

    // Totales combinados del mes
    const total = manualTotal + productTotal;
    const sinTerminar = manualSinTerminar + productSinTerminar;
    const finalizadas = manualFinalizadas + productFinalizadas;
    const aprobadas = manualAprobadas; // Solo proyectos tienen aprobadas
    const hoy = manualHoy + productHoy;

    // Encontrar trabajador top 1 del mes
    const userQuotationsMap = new Map<string, { name: string; count: number }>();
    
    manualQuotationsThisMonth.forEach(q => {
      if (q.createdBy) {
        const current = userQuotationsMap.get(q.createdBy) || { name: q.createdByName || 'Usuario', count: 0 };
        userQuotationsMap.set(q.createdBy, { ...current, count: current.count + 1 });
      }
    });
    
    productQuotationsThisMonth.forEach(q => {
      if (q.createdBy) {
        const current = userQuotationsMap.get(q.createdBy) || { name: q.createdByName || 'Usuario', count: 0 };
        userQuotationsMap.set(q.createdBy, { ...current, count: current.count + 1 });
      }
    });

    const topUser = Array.from(userQuotationsMap.values())
      .sort((a, b) => b.count - a.count)[0];

    return {
      total,
      sinTerminar,
      finalizadas,
      aprobadas,
      hoy,
      topUser: topUser ? { name: topUser.name, count: topUser.count } : null
    };
  }, [manualQuotations, productQuotations]);

  // Calcular estadísticas por usuario (solo mes actual)
  useEffect(() => {
    if (!allUsers.length) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Obtener primer día del mes actual
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    firstDayOfMonth.setHours(0, 0, 0, 0);
    
    console.log('📊 Calculando estadísticas...');
    console.log('Total usuarios:', allUsers.length);
    console.log('Total cotizaciones manuales:', manualQuotations.length);
    console.log('Total cotizaciones productos:', productQuotations.length);
    console.log('Primer día del mes:', firstDayOfMonth);
    
    // Inicializar mapa con TODOS los usuarios de la organización
    const userMap = new Map<string, {
      name: string;
      photoURL?: string;
      position?: string;
      lastLoginAt?: any;
      total: number;
      today: number;
      manual: {
        total: number;
        sin_terminar: number;
        finalizada: number;
        aprobada: number;
      };
      products: {
        total: number;
        sin_terminar: number;
        finalizada: number;
      };
    }>();

    // Inicializar todos los usuarios con valores en 0
    allUsers.forEach(user => {
      userMap.set(user.id, {
        name: user.displayName || user.email || 'Usuario',
        photoURL: user.photoURL,
        position: user.position,
        lastLoginAt: user.lastLoginAt,
        total: 0,
        today: 0,
        manual: {
          total: 0,
          sin_terminar: 0,
          finalizada: 0,
          aprobada: 0
        },
        products: {
          total: 0,
          sin_terminar: 0,
          finalizada: 0
        }
      });
    });

    // Procesar cotizaciones manuales (solo del mes actual)
    let manualCountThisMonth = 0;
    manualQuotations.forEach(quotation => {
      const userId = quotation.createdBy;
      const quotationDate = quotation.createdAt.toDate();
      
      // Solo contar si es del mes actual
      if (quotationDate < firstDayOfMonth) return;
      
      manualCountThisMonth++;
      
      if (!userId) {
        console.warn('⚠️ Cotización manual sin createdBy:', quotation.id);
        return;
      }
      
      if (!userMap.has(userId)) {
        console.warn('⚠️ Usuario no encontrado en la organización:', userId, quotation.createdByName);
        return;
      }
      
      const stats = userMap.get(userId)!;
      stats.total++;
      stats.manual.total++;
      
      // Contar por estado
      if (quotation.status === 'sin_terminar') stats.manual.sin_terminar++;
      else if (quotation.status === 'finalizada') stats.manual.finalizada++;
      else if (quotation.status === 'aprobada') stats.manual.aprobada++;
      
      if (quotationDate >= today) {
        stats.today++;
      }
    });

    // Procesar cotizaciones de productos (solo del mes actual)
    let productCountThisMonth = 0;
    productQuotations.forEach(quotation => {
      const userId = quotation.createdBy;
      const quotationDate = quotation.createdAt.toDate();
      
      // Solo contar si es del mes actual
      if (quotationDate < firstDayOfMonth) return;
      
      productCountThisMonth++;
      
      if (!userId) {
        console.warn('⚠️ Cotización de producto sin createdBy:', quotation.id);
        return;
      }
      
      if (!userMap.has(userId)) {
        console.warn('⚠️ Usuario no encontrado en la organización:', userId, quotation.createdByName);
        return;
      }
      
      const stats = userMap.get(userId)!;
      stats.total++;
      stats.products.total++;
      
      // Contar por estado
      if (quotation.status === 'sin_terminar') stats.products.sin_terminar++;
      else if (quotation.status === 'finalizada') stats.products.finalizada++;
      
      if (quotationDate >= today) {
        stats.today++;
      }
    });

    console.log('✅ Cotizaciones manuales del mes:', manualCountThisMonth);
    console.log('✅ Cotizaciones productos del mes:', productCountThisMonth);

    // Convertir a array y ordenar por total de cotizaciones
    const statsArray = Array.from(userMap.values()).sort((a, b) => b.total - a.total);
    console.log('📈 Top 3 usuarios:', statsArray.slice(0, 3).map(u => ({ name: u.name, total: u.total })));
    setUserStats(statsArray);
  }, [allUsers, manualQuotations, productQuotations]);

  // Actualizar logs en tiempo real
  useEffect(() => {
    if (!user?.organizationId) return;
    
    const loadLogs = async () => {
      try {
        const logs = await getRecentLogs(user.organizationId, {
          limitCount: 100
        });
        setRecentLogs(logs);
      } catch (error) {
        console.error('Error al cargar logs:', error);
      }
    };
    
    // Cargar logs iniciales solo si no se han cargado
    if (recentLogs.length === 0) {
      loadLogs();
    }
    
    // Actualizar logs cada 30 segundos para mantenerlos frescos
    const interval = setInterval(loadLogs, 30000);
    
    return () => clearInterval(interval);
  }, [user?.organizationId, recentLogs.length]);
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            {new Date().toLocaleDateString('es-ES', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500 dark:text-gray-400">Bienvenido</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">
            {user?.displayName || user?.email?.split('@')[0]}
          </p>
        </div>
      </div>

      {/* Estadísticas de Cotizaciones */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            Estadísticas de Cotizaciones
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Métricas combinadas de proyectos y productos - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {/* Trabajador Top 1 */}
            <div className="text-center">
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl mx-auto w-fit">
                <Award className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Top 1</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                {quotationStats.topUser ? quotationStats.topUser.name : 'N/A'}
              </p>
              {quotationStats.topUser && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {quotationStats.topUser.count}
                </p>
              )}
            </div>

            {/* Total Cotizaciones */}
            <div className="text-center">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl mx-auto w-fit">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Total</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{quotationStats.total}</p>
            </div>

            {/* Sin Terminar */}
            <div className="text-center">
              <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl mx-auto w-fit">
                <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Sin Terminar</p>
              <p className="text-lg font-bold text-orange-600 dark:text-orange-400">{quotationStats.sinTerminar}</p>
            </div>

            {/* Finalizadas */}
            <div className="text-center">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl mx-auto w-fit">
                <CheckCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Finalizadas</p>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{quotationStats.finalizadas}</p>
            </div>

            {/* Aprobadas */}
            <div className="text-center">
              <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl mx-auto w-fit">
                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Aprobadas</p>
              <p className="text-lg font-bold text-green-600 dark:text-green-400">{quotationStats.aprobadas}</p>
            </div>

            {/* Hoy */}
            <div className="text-center">
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl mx-auto w-fit">
                <Calendar className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider mt-2">Hoy</p>
              <p className="text-lg font-bold text-purple-600 dark:text-purple-400">{quotationStats.hoy}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas por Usuario */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <UserCheck className="w-6 h-6 text-violet-600" />
                Rendimiento por Usuario - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Cotizaciones realizadas este mes por cada miembro del equipo
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 dark:text-gray-400">Hoy</div>
              <div className="text-lg font-semibold text-violet-600 dark:text-violet-400">
                {userStats.reduce((sum, user) => sum + user.today, 0)}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6">
          {userStats.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                No hay datos de cotizaciones disponibles
              </p>
            </div>
          ) : (
            <UserStatsTable userStats={userStats} />
          )}
        </div>
      </div>

      {/* Actividad Reciente del Sistema (Logs) */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="w-6 h-6 text-blue-600" />
                Actividad Reciente del Sistema
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Últimas acciones realizadas en el sistema
              </p>
            </div>
            <button
              onClick={() => setShowLogFilters(!showLogFilters)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filtros
              {(logDateFilter !== '24h' || logUserFilter !== 'all') && (
                <span className="ml-1 px-2 py-0.5 text-xs bg-blue-500 text-white rounded-full">
                  {(logDateFilter !== '24h' ? 1 : 0) + (logUserFilter !== 'all' ? 1 : 0)}
                </span>
              )}
            </button>
          </div>

          {/* Controles de filtro */}
          {showLogFilters && (
            <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              {/* Filtro de fecha */}
              <div className="flex-1 min-w-[300px]">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Período de tiempo
                </label>
                <div className="space-y-2">
                  {/* Botones rápidos */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setLogDateFilter('24h')}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        logDateFilter === '24h'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      24 horas
                    </button>
                    <button
                      onClick={() => setLogDateFilter('7d')}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        logDateFilter === '7d'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      7 días
                    </button>
                    <button
                      onClick={() => setLogDateFilter('30d')}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        logDateFilter === '30d'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      30 días
                    </button>
                    <button
                      onClick={() => setLogDateFilter('all')}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        logDateFilter === 'all'
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                      }`}
                    >
                      Todo
                    </button>
                  </div>
                  
                  {/* Rango de fechas personalizado */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Desde</label>
                      <input
                        type="date"
                        value={logStartDate || ''}
                        onChange={(e) => setLogStartDate(e.target.value || null)}
                        className="w-full px-2 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Hasta</label>
                      <input
                        type="date"
                        value={logEndDate || ''}
                        onChange={(e) => setLogEndDate(e.target.value || null)}
                        className="w-full px-2 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Filtro de usuario */}
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Usuario
                </label>
                <select
                  value={logUserFilter}
                  onChange={(e) => setLogUserFilter(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos los usuarios</option>
                  {allUsers.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.displayName || user.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* Botón limpiar filtros */}
              {(logDateFilter !== '24h' || logUserFilter !== 'all' || logStartDate || logEndDate) && (
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setLogDateFilter('24h');
                      setLogUserFilter('all');
                      setLogStartDate(null);
                      setLogEndDate(null);
                    }}
                    className="px-3 py-1.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Contador de resultados */}
          <div className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            Mostrando {filteredLogs.length} {filteredLogs.length === 1 ? 'registro' : 'registros'}
          </div>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-96 overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12">
              <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                No hay actividad registrada con los filtros seleccionados
              </p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const logDate = log.timestamp?.toDate ? log.timestamp.toDate() : new Date();
              const timeAgo = getTimeAgo(logDate);
              
              return (
                <div key={log.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-start gap-4">
                    {/* Icono de acción */}
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                      log.action === 'CREATE' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' :
                      log.action === 'UPDATE' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' :
                      log.action === 'DELETE' ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400' :
                      'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400'
                    }`}>
                      {log.action === 'CREATE' && '+'}
                      {log.action === 'UPDATE' && '✏️'}
                      {log.action === 'DELETE' && '🗑️'}
                      {log.action === 'LOGIN' && '🔑'}
                    </div>
                    
                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {log.description}
                          </p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {log.userEmail || 'Sistema'}
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">•</span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {timeAgo}
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">•</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              formatLogAction(log.action).bgColor
                            }`}>
                              <span className={formatLogAction(log.action).color}>
                                {formatLogAction(log.action).text}
                              </span>
                            </span>
                          </div>
                        </div>
                        
                        {/* Botón de expandir */}
                        {log.metadata && Object.keys(log.metadata).length > 0 && (
                          <button
                            onClick={() => toggleLogExpansion(log.id)}
                            className="ml-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            title="Ver detalles"
                          >
                            {expandedLogs.has(log.id) ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </div>
                      
                      {/* Metadata expandida */}
                      {expandedLogs.has(log.id) && log.metadata && Object.keys(log.metadata).length > 0 && (
                        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Metadata:</p>
                          <div className="space-y-1">
                            {Object.entries(log.metadata).map(([key, value]) => (
                              <div key={key} className="flex items-center gap-2">
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-500 capitalize">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}:
                                </span>
                                <span className="text-xs text-gray-700 dark:text-gray-300">
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
        {/* Estado de Carga */}
        {loading && (
          <div className="p-16 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-primary"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400 font-medium">Cargando datos...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-6 bg-red-50 dark:bg-red-900/20 border-l-4 border-danger">
            <p className="text-danger font-medium">{error}</p>
          </div>
        )}

        {/* Tabla de Datos */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            {data.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">
                  No hay datos disponibles para mostrar
                </p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider min-w-[180px]">
                      Fecha
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Tipo
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                      Estado
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
                  {data.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.type === 'lead' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                            👥 Lead
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300">
                            💰 Cotización
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                        <div className="font-medium">{getClientName(item)}</div>
                        <div className="text-gray-500 dark:text-gray-400 text-xs">
                          {item.type === 'lead' ? item.email : item.clienteEmail}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.estado === 'pendiente'
                            ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300'
                            : item.estado === 'completado' || item.estado === 'cerrado'
                              ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
                          }`}>
                          {item.estado.charAt(0).toUpperCase() + item.estado.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Función auxiliar para formatear tiempo relativo
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Ahora';
  if (diffMins < 60) return `Hace ${diffMins} min`;
  if (diffHours < 24) return `Hace ${diffHours}h`;
  if (diffDays < 7) return `Hace ${diffDays}d`;
  
  return date.toLocaleDateString('es-ES', { 
    day: 'numeric', 
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  });
}

// Componente de Tarjeta de Estadística
interface StatCardProps {
  title: string;
  value: string;
  icon: any;
  color: 'blue' | 'green' | 'purple' | 'orange';
  trend?: string;
}

function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const bgColorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/10',
    green: 'bg-green-50 dark:bg-green-900/10',
    purple: 'bg-purple-50 dark:bg-purple-900/10',
    orange: 'bg-orange-50 dark:bg-orange-900/10',
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {value}
          </p>
          {trend && (
            <p className={`text-sm mt-2 font-medium ${trend.startsWith('+') ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
              {trend} vs mes anterior
            </p>
          )}
        </div>
        <div className={`${bgColorClasses[color]} p-3 rounded-xl`}>
          <Icon className={`w-6 h-6 ${colorClasses[color]} text-white`} />
        </div>
      </div>
    </div>
  );
}

// Componente de Tabla de Estadísticas de Usuario
interface UserStatsTableProps {
  userStats: any[];
}

function UserStatsTable({ userStats }: UserStatsTableProps) {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const { userProfile } = useAuth();

  // Función para formatear la última conexión
  const formatLastLogin = (lastLoginAt: any) => {
    if (!lastLoginAt) return 'Nunca';
    
    const date = lastLoginAt instanceof Date ? lastLoginAt : lastLoginAt.toDate();
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    if (diffDays < 7) return `Hace ${diffDays} d`;
    
    return date.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: 'short', 
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
  };

  // Verificar si el usuario inició sesión hoy
  const isUserLoggedInToday = () => {
    if (!userProfile?.lastLoginAt) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastLoginDate = userProfile.lastLoginAt instanceof Date 
      ? userProfile.lastLoginAt 
      : userProfile.lastLoginAt.toDate();
    return lastLoginDate >= today;
  };

  const toggleRow = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: '🥇', bg: 'bg-gradient-to-r from-yellow-100 to-yellow-200', text: 'text-yellow-800' };
    if (rank === 2) return { icon: '🥈', bg: 'bg-gradient-to-r from-blue-100 to-blue-200', text: 'text-blue-800' };
    if (rank === 3) return { icon: '🥉', bg: 'bg-gradient-to-r from-red-100 to-red-200', text: 'text-red-800' };
    return { icon: `#${rank}`, bg: 'bg-gray-50 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400' };
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              #
            </th>
            <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Usuario
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              Cargo
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-32">
              Última Conexión
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              Hoy
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-24">
              Productos
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-24">
              Proyectos
            </th>
            <th className="px-3 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-20">
              Total
            </th>
            <th className="px-2 py-2 text-center text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider w-16">
              
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-100 dark:divide-gray-800">
          {userStats.map((user, index) => {
            const rank = index + 1;
            const rankStyle = getRankBadge(rank);
            const isExpanded = expandedRows.has(index);
            const isTop3 = rank <= 3;

            return (
              <>
                <tr
                  key={index}
                  className={`transition-all duration-200 ${
                    isTop3 
                      ? rankStyle.bg + ' ' + rankStyle.text + ' shadow-sm'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  {/* Rank */}
                  <td className="px-3 py-3">
                    <div className={`text-2xl font-bold text-center ${
                      !isTop3 ? 'text-gray-400 dark:text-gray-500' : ''
                    }`}>
                      {rankStyle.icon}
                    </div>
                  </td>

                  {/* Usuario con foto */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full overflow-hidden ring-1 ring-white dark:ring-gray-700 shadow-sm">
                        {user.photoURL ? (
                          <img 
                            src={user.photoURL} 
                            alt={user.name} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-sm">${user.name.charAt(0).toUpperCase()}</div>`;
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white font-bold text-sm">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900 dark:text-white">{user.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{user.position || 'Sin cargo'}</div>
                        {isUserLoggedInToday() && (
                          <div className="text-xs font-medium flex items-center gap-1 text-green-600 dark:text-green-400">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                            <span>Activo hoy</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Cargo */}
                  <td className="px-3 py-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {user.position || '-'}
                    </div>
                  </td>

                  {/* Última Conexión */}
                  <td className="px-3 py-3">
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {user.lastLoginAt ? formatLastLogin(user.lastLoginAt) : 'Nunca'}
                    </div>
                  </td>

                  {/* Hoy */}
                  <td className="px-3 py-3 text-center">
                    <div className={`text-lg font-semibold ${
                      isTop3 ? 'text-yellow-700' : user.today > 0 ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-600'
                    }`}>
                      {user.today}
                    </div>
                  </td>

                  {/* Productos */}
                  <td className="px-3 py-3 text-center">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      isTop3 
                        ? 'bg-white/60 backdrop-blur-sm text-indigo-800'
                        : 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300'
                    }`}>
                      {user.products.total}
                    </div>
                  </td>

                  {/* Proyectos */}
                  <td className="px-3 py-3 text-center">
                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      isTop3 
                        ? 'bg-white/60 backdrop-blur-sm text-teal-800'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300'
                    }`}>
                      {user.manual.total}
                    </div>
                  </td>

                  {/* Total */}
                  <td className="px-3 py-3 text-center">
                    <div className={`text-xl font-bold ${
                      isTop3 ? 'text-yellow-800' : 'text-gray-900 dark:text-white'
                    }`}>
                      {user.total}
                    </div>
                  </td>

                  {/* Botón expandir */}
                  <td className="px-2 py-3 text-center">
                    <button
                      onClick={() => toggleRow(index)}
                      className={`p-1.5 rounded-lg transition-all duration-200 ${
                        isTop3
                          ? 'hover:bg-yellow-50 text-yellow-700'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 hover:scale-105 text-gray-600 dark:text-gray-400'
                      }`}
                      title={isExpanded ? 'Ocultar detalles' : 'Ver detalles'}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </button>
                  </td>
                </tr>

                {/* Fila expandida con detalles */}
                {isExpanded && (
                  <tr className="bg-gray-50 dark:bg-gray-800">
                    <td colSpan={8} className="px-4 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                        {/* Proyectos detallados */}
                        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 shadow-sm border-l-4 border-emerald-400">
                          <h4 className="font-semibold text-base text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                            <div className="w-3 h-3 bg-emerald-400 rounded-full"></div>
                            <span className="text-emerald-700 dark:text-emerald-300">Proyectos ({user.manual.total})</span>
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Sin terminar</span>
                              <span className="px-2 py-1 bg-orange-400 text-white rounded text-xs font-medium">
                                {user.manual.sin_terminar}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Finalizadas</span>
                              <span className="px-2 py-1 bg-blue-400 text-white rounded text-xs font-medium">
                                {user.manual.finalizada}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Aprobadas</span>
                              <span className="px-2 py-1 bg-green-400 text-white rounded text-xs font-medium">
                                {user.manual.aprobada}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Productos detallados */}
                        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 shadow-sm border-l-4 border-purple-400">
                          <h4 className="font-semibold text-base text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                            <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                            <span className="text-purple-700 dark:text-purple-300">Productos ({user.products.total})</span>
                          </h4>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Borradores</span>
                              <span className="px-2 py-1 bg-orange-400 text-white rounded text-xs font-medium">
                                {user.products.sin_terminar}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-600 dark:text-gray-400">Finalizadas</span>
                              <span className="px-2 py-1 bg-blue-400 text-white rounded text-xs font-medium">
                                {user.products.finalizada}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Componente de Tarjeta de Estadística de Usuario (DEPRECATED - mantenido por compatibilidad)
interface UserStatCardProps {
  userName: string;
  totalQuotations: number;
  todayQuotations: number;
  manualStats: {
    total: number;
    sin_terminar: number;
    finalizada: number;
    aprobada: number;
  };
  productStats: {
    total: number;
    sin_terminar: number;
    finalizada: number;
  };
  rank: number;
}

function UserStatCard({ 
  userName, 
  totalQuotations, 
  todayQuotations, 
  manualStats, 
  productStats, 
  rank 
}: UserStatCardProps) {
  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-600 dark:text-yellow-400';
      case 2: return 'text-gray-500 dark:text-gray-400';
      case 3: return 'text-orange-600 dark:text-orange-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-5 hover:shadow-md transition-all duration-200 hover:scale-[1.02]">
      {/* Header con ranking */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-bold ${getRankColor(rank)}`}>
            {getRankIcon(rank)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
              {userName}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Miembro del equipo
            </p>
          </div>
        </div>
      </div>

      {/* Estadísticas principales */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center p-3 bg-violet-50 dark:bg-violet-900/20 rounded-lg">
          <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
            {totalQuotations}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Total Cotizaciones
          </div>
        </div>
        <div className="text-center p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {todayQuotations}
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            Hoy
          </div>
        </div>
      </div>

      {/* Desglose por tipo */}
      <div className="space-y-3">
        {/* Proyectos */}
        <div className="border-l-2 border-emerald-500 pl-3">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              Proyectos
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">{manualStats.total}</span>
          </div>
          {manualStats.total > 0 && (
            <div className="flex gap-2 text-xs mt-1">
              <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded">
                Sin terminar: {manualStats.sin_terminar}
              </span>
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                Finalizadas: {manualStats.finalizada}
              </span>
              <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded">
                Aprobadas: {manualStats.aprobada}
              </span>
            </div>
          )}
        </div>

        {/* Productos */}
        <div className="border-l-2 border-violet-500 pl-3">
          <div className="flex items-center justify-between mb-1">
            <span className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <div className="w-2 h-2 bg-violet-500 rounded-full"></div>
              Productos
            </span>
            <span className="font-semibold text-gray-900 dark:text-white">{productStats.total}</span>
          </div>
          {productStats.total > 0 && (
            <div className="flex gap-2 text-xs mt-1">
              <span className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded">
                Borradores: {productStats.sin_terminar}
              </span>
              <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
                Finalizadas: {productStats.finalizada}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Indicador de rendimiento */}
      {todayQuotations > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-green-500" />
            <span className="text-xs text-green-600 dark:text-green-400 font-medium">
              Activo hoy • {todayQuotations} cotización{todayQuotations !== 1 ? 'es' : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
