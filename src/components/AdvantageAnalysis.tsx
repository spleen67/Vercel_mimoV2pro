import { AdvantageStats } from '../types/match';

interface AdvantageAnalysisProps {
  stats: AdvantageStats;
}

export default function AdvantageAnalysis({ stats }: AdvantageAnalysisProps) {
  const totalForPercentage = stats.advantageMinus + stats.advantagePlus + stats.advantagePlusPlus || 1;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-6">⚖️ Analyse des Avantages</h2>

      {/* Total and by half */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-blue-700">{stats.total}</div>
          <div className="text-sm text-blue-600">Total avantages</div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-green-700">{stats.firstHalf}</div>
          <div className="text-sm text-green-600">1ère mi-temps</div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-purple-700">{stats.secondHalf}</div>
          <div className="text-sm text-purple-600">2ème mi-temps</div>
        </div>
      </div>

      {/* Advantage breakdown */}
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Résultat des avantages</h3>
      <div className="space-y-4">
        {/* Advantage- */}
        <div className="flex items-center gap-4">
          <div className="w-24 text-right">
            <span className="text-sm font-medium text-gray-600">Advantage-</span>
          </div>
          <div className="flex-1">
            <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
              <div
                className="bg-gradient-to-r from-red-400 to-red-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                style={{ width: `${(stats.advantageMinus / totalForPercentage) * 100}%` }}
              >
                <span className="text-white text-sm font-bold">{stats.advantageMinus}</span>
              </div>
            </div>
          </div>
          <div className="w-16 text-left">
            <span className="text-xs text-gray-500">
              {((stats.advantageMinus / totalForPercentage) * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-500 ml-28 -mt-2">
          Retour en moins de 45s, pas de score
        </p>

        {/* Advantage+ */}
        <div className="flex items-center gap-4 mt-4">
          <div className="w-24 text-right">
            <span className="text-sm font-medium text-gray-600">Advantage+</span>
          </div>
          <div className="flex-1">
            <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
              <div
                className="bg-gradient-to-r from-yellow-400 to-yellow-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                style={{ width: `${(stats.advantagePlus / totalForPercentage) * 100}%` }}
              >
                <span className="text-white text-sm font-bold">{stats.advantagePlus}</span>
              </div>
            </div>
          </div>
          <div className="w-16 text-left">
            <span className="text-xs text-gray-500">
              {((stats.advantagePlus / totalForPercentage) * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-500 ml-28 -mt-2">
          Retour après 45s, pas de score
        </p>

        {/* Advantage++ */}
        <div className="flex items-center gap-4 mt-4">
          <div className="w-24 text-right">
            <span className="text-sm font-medium text-gray-600">Advantage++</span>
          </div>
          <div className="flex-1">
            <div className="bg-gray-100 rounded-full h-8 overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-400 to-green-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                style={{ width: `${(stats.advantagePlusPlus / totalForPercentage) * 100}%` }}
              >
                <span className="text-white text-sm font-bold">{stats.advantagePlusPlus}</span>
              </div>
            </div>
          </div>
          <div className="w-16 text-left">
            <span className="text-xs text-gray-500">
              {((stats.advantagePlusPlus / totalForPercentage) * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <p className="text-xs text-gray-500 ml-28 -mt-2">
          Avantage transformé en score
        </p>
      </div>

      {/* Efficiency indicator */}
      {stats.total > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-gray-700">Efficacité des avantages</div>
              <div className="text-xs text-gray-500">
                Pourcentage d'avantages transformés en points
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600">
              {((stats.advantagePlusPlus / stats.total) * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
