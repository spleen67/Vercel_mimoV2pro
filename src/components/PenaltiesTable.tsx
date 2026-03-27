import { PenaltyByType, MatchData, MatchEvent } from '../types/match';
import { getHalfTime } from '../utils/matchAnalysis';

interface PenaltiesTableProps {
  penaltiesByType: PenaltyByType[];
  events: MatchEvent[];
  matchData: MatchData;
}

export default function PenaltiesTable({ penaltiesByType, events, matchData }: PenaltiesTableProps) {
  const halfTime = getHalfTime(events);
  const penalties = events.filter(e => e.type === 'Penalty Conceded');

  // Calculate by half
  const homeFirstHalf = penalties.filter(p => p.team === 'HOME' && halfTime && p.time < halfTime).length;
  const homeSecondHalf = penalties.filter(p => p.team === 'HOME' && halfTime && p.time >= halfTime).length;
  const awayFirstHalf = penalties.filter(p => p.team === 'AWAY' && halfTime && p.time < halfTime).length;
  const awaySecondHalf = penalties.filter(p => p.team === 'AWAY' && halfTime && p.time >= halfTime).length;

  // By type and half
  const getStatsByTypeAndHalf = (type: string) => {
    const typePenalties = penalties.filter(p => p.detail === type);
    return {
      homeFirst: typePenalties.filter(p => p.team === 'HOME' && halfTime && p.time < halfTime).length,
      homeSecond: typePenalties.filter(p => p.team === 'HOME' && halfTime && p.time >= halfTime).length,
      awayFirst: typePenalties.filter(p => p.team === 'AWAY' && halfTime && p.time < halfTime).length,
      awaySecond: typePenalties.filter(p => p.team === 'AWAY' && halfTime && p.time >= halfTime).length,
    };
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-xl font-bold text-gray-800 mb-4">📋 Tableau des pénalités</h2>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-600 rounded-l-lg">
                Type de faute
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold text-white"
                style={{ backgroundColor: matchData.homeTeamColor }}
              >
                {matchData.homeTeamName}
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold text-white"
                style={{ backgroundColor: matchData.awayTeamColor }}
              >
                {matchData.awayTeamName}
              </th>
              <th className="text-center py-3 px-4 font-semibold text-gray-600 rounded-r-lg">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {penaltiesByType.map((row, index) => (
              <tr
                key={row.type}
                className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
              >
                <td className="py-3 px-4 font-medium text-gray-700">{row.type}</td>
                <td className="py-3 px-4 text-center">
                  <span 
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white font-bold text-sm"
                    style={{ backgroundColor: row.home > 0 ? matchData.homeTeamColor : '#d1d5db' }}
                  >
                    {row.home}
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  <span 
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full text-white font-bold text-sm"
                    style={{ backgroundColor: row.away > 0 ? matchData.awayTeamColor : '#d1d5db' }}
                  >
                    {row.away}
                  </span>
                </td>
                <td className="py-3 px-4 text-center font-bold text-gray-700">{row.total}</td>
              </tr>
            ))}
            {/* Totals row */}
            <tr className="bg-gray-100 font-bold">
              <td className="py-3 px-4 text-gray-700">TOTAL</td>
              <td className="py-3 px-4 text-center">
                <span 
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full text-white font-bold"
                  style={{ backgroundColor: matchData.homeTeamColor }}
                >
                  {penaltiesByType.reduce((sum, p) => sum + p.home, 0)}
                </span>
              </td>
              <td className="py-3 px-4 text-center">
                <span 
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full text-white font-bold"
                  style={{ backgroundColor: matchData.awayTeamColor }}
                >
                  {penaltiesByType.reduce((sum, p) => sum + p.away, 0)}
                </span>
              </td>
              <td className="py-3 px-4 text-center text-gray-700">
                {penaltiesByType.reduce((sum, p) => sum + p.total, 0)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* By Half Table */}
      <h3 className="text-lg font-semibold text-gray-700 mt-6 mb-3">Répartition par mi-temps</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-600 rounded-l-lg">
                Type de faute
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold"
                style={{ backgroundColor: matchData.homeTeamColor + '20', color: matchData.homeTeamColor }}
              >
                {matchData.homeTeamName} 1MT
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold"
                style={{ backgroundColor: matchData.homeTeamColor + '20', color: matchData.homeTeamColor }}
              >
                {matchData.homeTeamName} 2MT
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold"
                style={{ backgroundColor: matchData.awayTeamColor + '20', color: matchData.awayTeamColor }}
              >
                {matchData.awayTeamName} 1MT
              </th>
              <th 
                className="text-center py-3 px-4 font-semibold rounded-r-lg"
                style={{ backgroundColor: matchData.awayTeamColor + '20', color: matchData.awayTeamColor }}
              >
                {matchData.awayTeamName} 2MT
              </th>
            </tr>
          </thead>
          <tbody>
            {penaltiesByType.map((row, index) => {
              const stats = getStatsByTypeAndHalf(row.type);
              return (
                <tr
                  key={row.type}
                  className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                >
                  <td className="py-3 px-4 font-medium text-gray-700">{row.type}</td>
                  <td className="py-3 px-4 text-center font-semibold" style={{ color: matchData.homeTeamColor }}>
                    {stats.homeFirst}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold" style={{ color: matchData.homeTeamColor }}>
                    {stats.homeSecond}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold" style={{ color: matchData.awayTeamColor }}>
                    {stats.awayFirst}
                  </td>
                  <td className="py-3 px-4 text-center font-semibold" style={{ color: matchData.awayTeamColor }}>
                    {stats.awaySecond}
                  </td>
                </tr>
              );
            })}
            {/* Totals row */}
            <tr className="bg-gray-100 font-bold">
              <td className="py-3 px-4 text-gray-700">TOTAL</td>
              <td className="py-3 px-4 text-center" style={{ color: matchData.homeTeamColor }}>
                {homeFirstHalf}
              </td>
              <td className="py-3 px-4 text-center" style={{ color: matchData.homeTeamColor }}>
                {homeSecondHalf}
              </td>
              <td className="py-3 px-4 text-center" style={{ color: matchData.awayTeamColor }}>
                {awayFirstHalf}
              </td>
              <td className="py-3 px-4 text-center" style={{ color: matchData.awayTeamColor }}>
                {awaySecondHalf}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
