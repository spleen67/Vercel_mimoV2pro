import { KPIMetric } from '../types/match';

interface KPICardsProps {
  metrics: KPIMetric[];
}

const colorClasses: Record<string, { bg: string; text: string; icon: string }> = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-700', icon: 'bg-blue-500' },
  red: { bg: 'bg-red-50', text: 'text-red-700', icon: 'bg-red-500' },
  green: { bg: 'bg-green-50', text: 'text-green-700', icon: 'bg-green-500' },
  yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700', icon: 'bg-yellow-500' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-700', icon: 'bg-purple-500' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-700', icon: 'bg-orange-500' },
};

export default function KPICards({ metrics }: KPICardsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {metrics.map((metric, index) => {
        const colors = colorClasses[metric.color || 'blue'];
        return (
          <div
            key={index}
            className={`${colors.bg} rounded-2xl p-4 transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-2 h-2 rounded-full ${colors.icon}`}></div>
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {metric.label}
              </span>
            </div>
            <div className={`text-2xl font-bold ${colors.text}`}>
              {metric.value}
            </div>
            {metric.subValue && (
              <div className="text-xs text-gray-500 mt-1">{metric.subValue}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
