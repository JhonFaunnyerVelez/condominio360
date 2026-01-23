import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Clock, Calendar, UserCheck, Activity, Filter, X, Award, CheckCircle } from 'lucide-react';
import { subscribeToManualQuotations } from '../services/manualQuotations.api';
import { subscribeToProductQuotations } from '../services/productQuotations.api';
import { getUsers } from '../services/usersService';
import { getRecentLogs } from '../services/logService';
import type { ManualQuotation } from '../types/manualQuotation';
import type { ProductQuotation } from '../types/productQuotation';
import type { User } from '../types/user';
import type { SystemLog } from '../types/log';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { UserPerformance } from '../components/dashboard/UserPerformance';

export default function DashboardPage() {
  const { user, userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Estados para cotizaciones
  const [manualQuotations, setManualQuotations] = useState<ManualQuotation[]>([]);
  const [productQuotations, setProductQuotations] = useState<ProductQuotation[]>([]);
  const [userStats, setUserStats] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [recentLogs, setRecentLogs] = useState<SystemLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<SystemLog[]>([]);
  
  // Estados para filtros de logs
  const [logDateFilter, setLogDateFilter] = useState<'24h' | '7d' | '30d' | 'all'>('24h');
  const [logUserFilter, setLogUserFilter] = useState<string>('all');
  const [logActionFilter, setLogActionFilter] = useState<string>('all');
  const [logStartDate, setLogStartDate] = useState<string | null>(null);
  const [logEndDate, setLogEndDate] = useState<string | null>(null);
  const [showLogFilters, setShowLogFilters] = useState(true);

  // Función para cargar logs con filtros desde la base de datos
  const loadFilteredLogs = useCallback(async () => {
    if (!user?.organizationId) return;
    
    try {
      setLoading(true);
      
      // Preparar opciones de filtro
      const options: any = {};
      
      // Agregar filtro de usuario (manejar authUid y email)
      if (logUserFilter && logUserFilter !== 'all') {
        if (logUserFilter.startsWith('email:')) {
          // Filtro por email
          const email = logUserFilter.replace('email:', '');
          options.userEmail = email;
          console.log('Debug - Filtrando por userEmail:', email);
        } else {
          // Filtro por userId (authUid)
          options.userId = logUserFilter;
          console.log('Debug - Filtrando por userId (authUid):', logUserFilter);
        }
      }
      
      // Agregar filtro de acciones
      if (logActionFilter && logActionFilter !== 'all') {
        options.action = logActionFilter;
        console.log('Debug - Filtrando por acción:', logActionFilter);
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
      console.log('=== DEBUG FILTRO USUARIO ===');
      console.log('1. Opciones enviadas:', JSON.stringify(options, null, 2));
      console.log('2. Logs obtenidos:', logs.length, 'logs');
      console.log('3. logUserFilter actual:', logUserFilter);
      console.log('4. Mi user.email:', user.email);
      console.log('5. Mi userProfile.id:', userProfile?.id);
      console.log('6. Muestra de logs:');
      logs.slice(0, 5).forEach((log, index) => {
        console.log(`   Log ${index + 1}:`, {
          id: log.id,
          userId: log.userId,
          userEmail: log.userEmail,
          description: log.description
        });
      });
      console.log('========================');
      setRecentLogs(logs);
      setFilteredLogs(logs); // Ya vienen filtrados de la BD
    } catch (error) {
      console.error('Error al cargar logs filtrados:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.organizationId, logUserFilter, logStartDate, logEndDate, logDateFilter, logActionFilter]);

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

        // Cargar todos los usuarios de la organización
        const users = await getUsers(user.organizationId);
        setAllUsers(users);

        // Cargar logs recientes con filtros
        const logs = await getRecentLogs(user.organizationId, {
          limitCount: 100
        });
        setRecentLogs(logs);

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

        console.log('✅ Datos cargados exitosamente');
        
        return () => {
          unsubscribeManual();
          unsubscribeProduct();
        };
      } catch (err) {
        console.error('❌ Error al cargar datos:', err);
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
          <UserPerformance userStats={userStats} loading={loading} />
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
                  onChange={(e) => {
                    console.log('=== DEBUG SELECTOR ===');
                    console.log('1. Valor seleccionado:', e.target.value);
                    console.log('2. Tipo de valor:', typeof e.target.value);
                    console.log('3. Es email?', e.target.value.includes('@'));
                    console.log('========================');
                    setLogUserFilter(e.target.value);
                  }}
                  className="w-full px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">🌐 Todos los usuarios</option>
                  
                  {/* Mi usuario */}
                  {userProfile && (
                    <option key="mi-usuario" value={userProfile.id}>
                      👤 Yo: {userProfile.displayName || userProfile.email}
                    </option>
                  )}
                  
                  {/* Separador */}
                  <option disabled>─────────────────</option>
                  
                  {/* Lista de usuarios */}
                  {allUsers
                    .filter(user => user.id !== userProfile?.id) // Excluir al usuario actual
                    .sort((a, b) => (a.displayName || a.email).localeCompare(b.displayName || b.email)) // Ordenar alfabéticamente
                    .map(user => (
                      <option key={user.id} value={user.authUid || user.id}>
                        👤 {user.displayName || user.email}
                      </option>
                    ))}
                  
                  {/* Si no hay otros usuarios */}
                  {allUsers.filter(user => user.id !== userProfile?.id).length === 0 && (
                    <option disabled>No hay otros usuarios</option>
                  )}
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

        <RecentActivity 
          logs={filteredLogs} 
          loading={loading}
          onDelete={loadFilteredLogs}
          logDateFilter={logDateFilter}
          logUserFilter={logUserFilter}
          logStartDate={logStartDate}
          logEndDate={logEndDate}
          allUsers={allUsers}
          logActionFilter={logActionFilter}
          onActionFilterChange={setLogActionFilter}
        />
      </div>
    </div>
  );
}
