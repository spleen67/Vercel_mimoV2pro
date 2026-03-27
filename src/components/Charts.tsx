import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { PenaltyByType, PenaltyByPeriod, MatchData } from '../types/match';
import { getHalfTime } from '../utils/matchAnalysis';
import { MatchEvent } from '../types/match';

interface ChartsProps {
  penaltiesByType: PenaltyByType[];
  penaltiesByPeriod: PenaltyByPeriod[];
  penaltiesCumulative: any[];
  matchData: MatchData;
  events: MatchEvent[];
}

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

export default function Charts({
  penaltiesByType,
  penaltiesByPeriod,
  penaltiesCumulative,
  matchData,
  events,
}: ChartsProps) {
  const halfTime = getHalfTime(events);
  const halfTimeMinute = halfTime ? Math.floor(halfTime / 60) : 40;

  const pieData = penaltiesByType.map(p => ({
    name: p.type,
    value: p.total,
    percentage: ((p.total / penaltiesByType.reduce((sum, t) => sum + t.total, 0)) * 100).toFixed(1),
  }));

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-gray-600">Total: {payload[0].value}</p>
          <p className="text-gray-600">{payload[0].payload.percentage}%</p>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border">
          <p className="font-semibold">Période: {label} min</p>
          {payload.map((p: any, i: number) => (
            <p key={i} style={{ color: p.color }}>
              {p.name}: {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Pie Chart - Penalties by Type */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📊 Répartition par type de faute</h3>
        <div className="flex flex-col lg:flex-row items-center">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ payload }: any) => `${payload?.percentage || ''}%`}
                labelLine={false}
              >
                {pieData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2 mt-4 lg:mt-0">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-gray-600">{entry.name}</span>
                <span className="text-sm font-semibold">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart - Penalties by Period */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📈 Pénalités par période de 10 min</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={penaltiesByPeriod} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${value}'`}
            />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip content={<CustomBarTooltip />} />
            <Legend />
            {/* Half-time line */}
            <svg>
              <line
                x1={`${(halfTimeMinute / 10) * 100}%`}
                y1="0"
                x2={`${(halfTimeMinute / 10) * 100}%`}
                y2="100%"
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
            </svg>
            <Bar
              dataKey="home"
              name={matchData.homeTeamName}
              fill={matchData.homeTeamColor}
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="away"
              name={matchData.awayTeamName}
              fill={matchData.awayTeamColor}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex justify-center mt-2">
          <div className="flex items-center gap-2 text-sm text-yellow-600">
            <div className="w-4 h-0.5 bg-yellow-400"></div>
            <span>Ligne de mi-temps ({halfTimeMinute}')</span>
          </div>
        </div>
      </div>

      {/* Line Chart - Cumulative Penalties */}
      <div className="bg-white rounded-2xl shadow-lg p-6 lg:col-span-2">
        <h3 className="text-lg font-bold text-gray-800 mb-4">📉 Cumul des pénalités par équipe</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={penaltiesCumulative}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="period"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${value}'`}
            />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 rounded-lg shadow-lg border">
                      <p className="font-semibold">Période: {label} min</p>
                      {payload.map((p: any, i: number) => (
                        <p key={i} style={{ color: p.color }}>
                          {p.name}: {p.value} pénalités
                        </p>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="home"
              name={matchData.homeTeamName}
              stroke={matchData.homeTeamColor}
              strokeWidth={3}
              dot={{ fill: matchData.homeTeamColor, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="away"
              name={matchData.awayTeamName}
              stroke={matchData.awayTeamColor}
              strokeWidth={3}
              dot={{ fill: matchData.awayTeamColor, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
