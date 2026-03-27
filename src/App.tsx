import { useState, useCallback } from 'react';
import { MatchData } from './types/match';
import {
  getPenaltiesByType,
  getPenaltiesByPeriod,
  getPenaltiesCumulative,
  detectPenaltySeries,
  getAdvantageStats,
  getKPIMetrics,
  getHalfTime,
  getFullTime,
  exportToPDF,
} from './utils/matchAnalysis';
import KPICards from './components/KPICards';
import PenaltiesTable from './components/PenaltiesTable';
import Charts from './components/Charts';
import Timeline from './components/Timeline';
import SeriesAnalysis from './components/SeriesAnalysis';
import AdvantageAnalysis from './components/AdvantageAnalysis';

const sampleData: MatchData = {
  events: [
    { id: "1765720888584-0.07664970796338388", time: 83, type: "Penalty Conceded", team: "HOME", detail: "Jeu déloyal" },
    { id: "1765721029935-0.2753960507006379", time: 224, type: "Supervisor Alert" },
    { id: "1765721213843-0.8983903754920582", time: 408, type: "Advantage" },
    { id: "1765721265179-0.9445223001254509", time: 460, type: "Penalty Conceded", team: "HOME", detail: "Jeu déloyal" },
    { id: "1765721440489-0.11559617968921954", time: 635, type: "Penalty Conceded", team: "HOME", detail: "Jeu déloyal" },
    { id: "1765721734494-0.40396061753584966", time: 894, type: "Penalty Conceded", team: "HOME", detail: "Alignement" },
    { id: "1765721813702-0.17615716495510858", time: 973, type: "Advantage" },
    { id: "1765721819952-0.7024116486432953", time: 980, type: "Penalty Conceded", team: "HOME", detail: "Mêlée" },
    { id: "1765721902440-0.14128109574662773", time: 1062, type: "Penalty Conceded", team: "AWAY", detail: "Placage/Ruck" },
    { id: "1765721994504-0.3249804697886771", time: 1154, type: "Penalty Conceded", team: "HOME", detail: "Jeu déloyal" },
    { id: "1765722015130-0.13171045047950103", time: 1175, type: "Yellow Card", team: "HOME", detail: "Jeu déloyal" },
    { id: "1765722119893-0.262126826500506", time: 1279, type: "Advantage" },
    { id: "1765722127952-0.635311096933876", time: 1288, type: "Penalty Conceded", team: "HOME", detail: "Mêlée" },
    { id: "1765722664982-0.7716882315521816", time: 1825, type: "Penalty Kick", team: "AWAY", points: 3 },
    { id: "1765723911567-ht", time: 2505, type: "Half Time" },
    { id: "1765725132476-0.804522789907441", time: 3475, type: "Penalty Conceded", team: "AWAY", detail: "Espace" },
    { id: "1765725137988-0.006524528483867753", time: 3480, type: "White Card", team: "AWAY", detail: "Espace" },
    { id: "1765725560782-0.5355031417304146", time: 3903, type: "Scrum", team: "HOME", detail: "Jouée" },
    { id: "1765725622353-0.825422743348317", time: 3965, type: "Penalty Conceded", team: "AWAY", detail: "Alignement" },
    { id: "1765725725370-0.19028775903055017", time: 4068, type: "Scrum", team: "HOME", detail: "Jouée" },
    { id: "1765725810612-0.1796674426038326", time: 4153, type: "Penalty Try", team: "HOME", points: 7 },
    { id: "1765725821321-0.8892674949027891", time: 4164, type: "Yellow Card", team: "AWAY", detail: "Jeu déloyal" },
    { id: "1765725922649-0.10370598213507587", time: 4265, type: "Advantage" },
    { id: "1765726020183-0.18811318697978008", time: 4362, type: "Penalty Conceded", team: "AWAY", detail: "Jeu déloyal" },
    { id: "1765726224067-0.39090374797166283", time: 4566, type: "Penalty Conceded", team: "HOME", detail: "Espace" },
    { id: "1765726626929-ft", time: 4864, type: "Full Time" },
    { id: "1765726527965-0.5024470539343653", time: 4870, type: "Penalty Conceded", team: "HOME", detail: "Mêlée" },
    { id: "1765726567929-0.42565584588727745", time: 4910, type: "Scrum", team: "HOME", detail: "Jouée" },
  ],
  homeTeamName: "Chartres",
  awayTeamName: "Le Rheu",
  homeTeamColor: "#3b82f6",
  awayTeamColor: "#878787",
  yellowCardDuration: 10,
  whiteCardDuration: 10,
  matchDate: "2025-12-14",
  refereeName: "R GOU",
  matchLevel: "FEDERAL 2",
};

export default function App() {
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [jsonInput, setJsonInput] = useState('');
  const [showJsonModal, setShowJsonModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          setMatchData(data);
          setError(null);
        } catch {
          setError('Erreur lors de la lecture du fichier JSON');
        }
      };
      reader.readAsText(file);
    }
  }, []);

  const handleJsonPaste = useCallback(() => {
    try {
      const data = JSON.parse(jsonInput);
      setMatchData(data);
      setError(null);
      setShowJsonModal(false);
      setJsonInput('');
    } catch {
      setError('JSON invalide. Vérifiez le format.');
    }
  }, [jsonInput]);

  const loadSampleData = useCallback(() => {
    setMatchData(sampleData);
    setError(null);
  }, []);

  const handleExportPDF = useCallback(() => {
    if (matchData) {
      exportToPDF(matchData, matchData.events);
    }
  }, [matchData]);

  if (!matchData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 max-w-lg w-full border border-white/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl mb-4">
              <span className="text-4xl">🏉</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Rugby Match Analyzer</h1>
            <p className="text-blue-200">Analysez les statistiques de votre match de rugby</p>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
              <p className="text-red-200 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            {/* File Upload */}
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-blue-400/50 rounded-xl cursor-pointer bg-white/5 hover:bg-white/10 transition-all">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <span className="text-4xl mb-2">📁</span>
                <p className="text-sm text-blue-200">
                  <span className="font-semibold">Cliquez pour charger</span> un fichier JSON
                </p>
              </div>
              <input
                type="file"
                className="hidden"
                accept=".json"
                onChange={handleFileUpload}
              />
            </label>

            {/* JSON Paste Button */}
            <button
              onClick={() => setShowJsonModal(true)}
              className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all flex items-center justify-center gap-2"
            >
              <span className="text-2xl">📋</span>
              Coller les données JSON
            </button>

            {/* Sample Data Button */}
            <button
              onClick={loadSampleData}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-xl text-white font-medium transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span className="text-2xl">🎯</span>
              Charger les données d'exemple
            </button>
          </div>

          {/* JSON Modal */}
          {showJsonModal && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-slate-800 rounded-2xl p-6 max-w-2xl w-full border border-white/20">
                <h3 className="text-xl font-bold text-white mb-4">Coller les données JSON</h3>
                <textarea
                  value={jsonInput}
                  onChange={(e) => setJsonInput(e.target.value)}
                  className="w-full h-64 bg-slate-900 text-white rounded-xl p-4 font-mono text-sm border border-white/20 focus:border-blue-500 focus:outline-none"
                  placeholder='{"events": [...], "homeTeamName": "...", ...}'
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={handleJsonPaste}
                    className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white font-medium hover:from-green-600 hover:to-emerald-700 transition-all"
                  >
                    ✓ Valider
                  </button>
                  <button
                    onClick={() => setShowJsonModal(false)}
                    className="flex-1 py-3 bg-white/10 rounded-xl text-white font-medium hover:bg-white/20 transition-all"
                  >
                    ✕ Annuler
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const halfTime = getHalfTime(matchData.events);
  const fullTime = getFullTime(matchData.events) || Math.max(...matchData.events.map(e => e.time));
  const penaltiesByType = getPenaltiesByType(matchData.events);
  const penaltiesByPeriod = getPenaltiesByPeriod(matchData.events, fullTime);
  const penaltiesCumulative = getPenaltiesCumulative(matchData.events, fullTime);
  const series = detectPenaltySeries(matchData.events);
  const advantageStats = getAdvantageStats(matchData.events, halfTime);
  const kpiMetrics = getKPIMetrics(matchData.events, matchData);

  const tabs = [
    { id: 'dashboard', label: '📊 Tableau de bord', icon: '📊' },
    { id: 'charts', label: '📈 Graphiques', icon: '📈' },
    { id: 'timeline', label: '📅 Timeline', icon: '📅' },
    { id: 'series', label: '🔥 Séries', icon: '🔥' },
    { id: 'advantages', label: '⚖️ Avantages', icon: '⚖️' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                <span className="text-2xl">🏉</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  {matchData.homeTeamName} <span className="text-gray-400">vs</span> {matchData.awayTeamName}
                </h1>
                <p className="text-sm text-gray-500">
                  {matchData.matchDate} • {matchData.matchLevel} • Arbitre: {matchData.refereeName}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleExportPDF}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium flex items-center gap-2 transition-all shadow-md"
              >
                <span>📄</span> Exporter PDF
              </button>
              <button
                onClick={() => setMatchData(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium flex items-center gap-2 transition-all"
              >
                <span>🔄</span> Nouveau match
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white/60 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto py-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <KPICards metrics={kpiMetrics} />
            <PenaltiesTable
              penaltiesByType={penaltiesByType}
              events={matchData.events}
              matchData={matchData}
            />
          </div>
        )}

        {activeTab === 'charts' && (
          <Charts
            penaltiesByType={penaltiesByType}
            penaltiesByPeriod={penaltiesByPeriod}
            penaltiesCumulative={penaltiesCumulative}
            matchData={matchData}
            events={matchData.events}
          />
        )}

        {activeTab === 'timeline' && (
          <Timeline matchData={matchData} />
        )}

        {activeTab === 'series' && (
          <SeriesAnalysis series={series} matchData={matchData} />
        )}

        {activeTab === 'advantages' && (
          <AdvantageAnalysis stats={advantageStats} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          Rugby Match Analyzer • Analyse de performance arbitrale
        </div>
      </footer>
    </div>
  );
}
