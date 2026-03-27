import { PenaltySeries, MatchData } from '../types/match';
import { formatTime } from '../utils/matchAnalysis';

interface SeriesAnalysisProps {
  series: PenaltySeries[];
  matchData: MatchData;
}

const severityConfig = {
  normal: {
    bg: 'bg-yellow-50',
    border: 'border-yellow-200',
    text: 'text-yellow-800',
    badge: 'bg-yellow-100 text-yellow-700',
    label: 'Normal (3 pénalités)',
    icon: '⚠️',
  },
  moderate: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-800',
    badge: 'bg-orange-100 text-orange-700',
    label: 'Modéré (4 pénalités/10min)',
    icon: '🔶',
  },
  high: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    badge: 'bg-red-100 text-red-700',
    label: 'Élevé (5+ pénalités/10min)',
    icon: '🔴',
  },
};

export default function SeriesAnalysis({ series, matchData }: SeriesAnalysisProps) {
  const homeSeries = series.filter(s => s.team === 'HOME');
  const awaySeries = series.filter(s => s.team === 'AWAY');

  const getTeamName = (team: 'HOME' | 'AWAY') =>
    team === 'HOME' ? matchData.homeTeamName : matchData.awayTeamName;
  const getTeamColor = (team: 'HOME' | 'AWAY') =>
    team === 'HOME' ? matchData.homeTeamColor : matchData.awayTeamColor;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">🔥 Analyse des Séries - Momentum</h2>
      
      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Légende des séries</h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(severityConfig).map(([key, config]) => (
            <div key={key} className="flex items-center gap-2">
              <span>{config.icon}</span>
              <span className="text-sm text-gray-600">{config.label}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-2">
          Une série se termine lorsqu'un carton est donné. 4 pénalités en moins de 10 min sans carton = modéré, 5+ = élevé.
        </p>
      </div>

      {series.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">✅</div>
          <p>Aucune série de pénalités détectée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Home Team Series */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: getTeamColor('HOME') }}
              />
              <h3 className="text-lg font-semibold">{getTeamName('HOME')}</h3>
              <span className="text-sm text-gray-500">({homeSeries.length} série(s))</span>
            </div>
            {homeSeries.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Pas de série détectée</p>
            ) : (
              <div className="space-y-3">
                {homeSeries.map((s, i) => {
                  const config = severityConfig[s.severity];
                  return (
                    <div
                      key={i}
                      className={`${config.bg} ${config.border} border rounded-xl p-4`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg">{config.icon}</span>
                        <span className={`${config.badge} px-2 py-1 rounded-full text-xs font-medium`}>
                          {config.label}
                        </span>
                      </div>
                      <div className={`${config.text} font-bold text-xl`}>
                        {s.count} pénalités
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        De {formatTime(s.startTime)} à {formatTime(s.endTime)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {s.endedByCard ? '🛑 Arrêté par un carton' : '⏱️ Fin de période'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Away Team Series */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: getTeamColor('AWAY') }}
              />
              <h3 className="text-lg font-semibold">{getTeamName('AWAY')}</h3>
              <span className="text-sm text-gray-500">({awaySeries.length} série(s))</span>
            </div>
            {awaySeries.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Pas de série détectée</p>
            ) : (
              <div className="space-y-3">
                {awaySeries.map((s, i) => {
                  const config = severityConfig[s.severity];
                  return (
                    <div
                      key={i}
                      className={`${config.bg} ${config.border} border rounded-xl p-4`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg">{config.icon}</span>
                        <span className={`${config.badge} px-2 py-1 rounded-full text-xs font-medium`}>
                          {config.label}
                        </span>
                      </div>
                      <div className={`${config.text} font-bold text-xl`}>
                        {s.count} pénalités
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        De {formatTime(s.startTime)} à {formatTime(s.endTime)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {s.endedByCard ? '🛑 Arrêté par un carton' : '⏱️ Fin de période'}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Summary */}
      {series.length > 0 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">📊 Résumé</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-yellow-600">
                {series.filter(s => s.severity === 'normal').length}
              </div>
              <div className="text-xs text-gray-500">Séries normales</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {series.filter(s => s.severity === 'moderate').length}
              </div>
              <div className="text-xs text-gray-500">Séries modérées</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">
                {series.filter(s => s.severity === 'high').length}
              </div>
              <div className="text-xs text-gray-500">Séries élevées</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
