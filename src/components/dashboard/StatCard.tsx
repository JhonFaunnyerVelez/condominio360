interface StatCardProps {
  title: string;
  value: string;
  icon: any;
  color: 'blue' | 'green' | 'purple' | 'orange';
  trend?: string;
}

export function StatCard({ title, value, icon: Icon, color, trend }: StatCardProps) {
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
    <div className={`${bgColorClasses[color]} rounded-xl p-6 border border-gray-200 dark:border-gray-700`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          {trend && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{trend}</p>
          )}
        </div>
        <div className={`${bgColorClasses[color]} p-3 rounded-xl`}>
          <Icon className={`w-6 h-6 ${colorClasses[color]} text-white`} />
        </div>
      </div>
    </div>
  );
}
