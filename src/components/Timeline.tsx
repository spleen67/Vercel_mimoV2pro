import React, { useState, useMemo } from 'react';

interface MatchEvent {
  id: string;
  time: number;
  type: string;
  team?: string;
  detail?: string;
  points?: number;
}

interface MatchData {
  events: MatchEvent[];
  homeTeamName: string;
  awayTeamName: string;
  homeTeamColor: string;
  awayTeamColor: string;
  yellowCardDuration: number;
  whiteCardDuration: number;
  matchDate: string;
  refereeName: string;
  matchLevel: string;
}

interface TimelineProps {
  matchData: MatchData;
}

type FilterType = 'penalty' | 'cards' | 'scores';

const Timeline: React.FC<TimelineProps> = ({ matchData }) => {
  const [filters, setFilters] = useState<FilterType[]>(['penalty', 'cards', 'scores']);

  const toggleFilter = (filter: FilterType) => {
    setFilters(prev => 
      prev.includes(filter) 
        ? prev.filter(f => f !== filter)
        : [...prev, filter]
    );
  };

  const filterOptions: { value: FilterType; label: string; icon: string }[] = [
    { value: 'penalty', label: 'Pénalités', icon: '🏉' },
    { value: 'cards', label: 'Cartons', icon: '🟨' },
    { value: 'scores', label: 'Scores', icon: '🏆' },
  ];

  const getEventIcon = (type: string): string => {
    switch (type) {
      case 'Penalty Conceded': return '🏉';
      case 'Yellow Card': return '🟨';
      case 'Red Card': return '🟥';
      case 'White Card': return '⬜';
      case 'Penalty Kick': return '🥾';
      case 'Penalty Try': return '🎯';
      case 'Try': return '🏃';
      case 'Conversion': return '✅';
      default: return '📌';
    }
  };

  const getEventColor = (type: string): { bg: string; border: string; text: string } => {
    switch (type) {
      case 'Penalty Conceded': return { bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-700' };
      case 'Yellow Card': return { bg: 'bg-yellow-100', border: 'border-yellow-500', text: 'text-yellow-700' };
      case 'Red Card': return { bg: 'bg-red-100', border: 'border-red-500', text: 'text-red-700' };
      case 'White Card': return { bg: 'bg-gray-100', border: 'border-gray-400', text: 'text-gray-700' };
      case 'Penalty Kick': return { bg: 'bg-green-100', border: 'border-green-500', text: 'text-green-700' };
      case 'Penalty Try': 
      case 'Try': 
      case 'Conversion': 
        return { bg: 'bg-emerald-100', border: 'border-emerald-500', text: 'text-emerald-700' };
      default: return { bg: 'bg-gray-50', border: 'border-gray-300', text: 'text-gray-600' };
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getMatchDuration = (): number => {
    const fullTime = matchData.events.find(e => e.type === 'Full Time');
    return fullTime ? fullTime.time : 4800;
  };

  const shouldShowEvent = (event: MatchEvent): boolean => {
    if (event.type === 'Half Time' || event.type === 'Full Time') return false;
    if (!event.team) return false;
    
    const isPenalty = event.type === 'Penalty Conceded';
    const isCard = ['Yellow Card', 'Red Card', 'White Card'].includes(event.type);
    const isScore = ['Penalty Kick', 'Penalty Try', 'Try', 'Conversion'].includes(event.type);

    if (filters.includes('penalty') && isPenalty) return true;
    if (filters.includes('cards') && isCard) return true;
    if (filters.includes('scores') && isScore) return true;
    
    return false;
  };

  const filteredEvents = useMemo(() => {
    return matchData.events
      .filter(shouldShowEvent)
      .sort((a, b) => a.time - b.time);
  }, [matchData.events, filters]);

  const halfTimeEvent = matchData.events.find(e => e.type === 'Half Time');
  const fullTimeEvent = matchData.events.find(e => e.type === 'Full Time');
  const matchDuration = getMatchDuration();

  const getScoreAtTime = (time: number): { home: number; away: number } => {
    let homeScore = 0;
    let awayScore = 0;
    
    for (const event of matchData.events) {
      if (event.time > time) break;
      if (event.points && event.team) {
        if (event.team === 'HOME') homeScore += event.points;
        else awayScore += event.points;
      }
    }
    
    return { home: homeScore, away: awayScore };
  };

  const halfTimeScore = halfTimeEvent ? getScoreAtTime(halfTimeEvent.time) : { home: 0, away: 0 };
  const finalScore = getScoreAtTime(matchDuration);

  const timeMarkers = useMemo(() => {
    const markers = [];
    const tenMinutes = 600;
    for (let t = 0; t <= matchDuration; t += tenMinutes) {
      markers.push(t);
    }
    if (markers[markers.length - 1] !== matchDuration) {
      markers.push(matchDuration);
    }
    return markers;
  }, [matchDuration]);

  const getPositionPercent = (time: number): number => {
    return (time / matchDuration) * 100;
  };

  // Count stats
  const homePenalties = matchData.events.filter(e => e.type === 'Penalty Conceded' && e.team === 'HOME').length;
  const awayPenalties = matchData.events.filter(e => e.type === 'Penalty Conceded' && e.team === 'AWAY').length;
  const homeCards = matchData.events.filter(e => ['Yellow Card', 'Red Card', 'White Card'].includes(e.type) && e.team === 'HOME').length;
  const awayCards = matchData.events.filter(e => ['Yellow Card', 'Red Card', 'White Card'].includes(e.type) && e.team === 'AWAY').length;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          📅 Timeline des Événements
        </h2>
        
        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {filterOptions.map(option => (
            <button
              key={option.value}
              onClick={() => toggleFilter(option.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                filters.includes(option.value)
                  ? 'bg-blue-600 text-white shadow-md scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {option.icon} {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-sm">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: matchData.homeTeamColor }}></span>
          <span className="font-medium">{matchData.homeTeamName}</span>
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: matchData.awayTeamColor }}></span>
          <span className="font-medium">{matchData.awayTeamName}</span>
        </span>
        <span className="text-gray-300">|</span>
        <span>🏉 Pénalité</span>
        <span>🟨 Carton Jaune</span>
        <span>⬜ Carton Blanc</span>
        <span>🟥 Carton Rouge</span>
        <span>🥾/🎯/🏃 Score</span>
      </div>

      {/* Vertical Timeline Container */}
      <div className="relative overflow-x-auto pb-4">
        <div className="min-w-[800px]">
          {/* Header with team names */}
          <div className="flex mb-4 sticky top-0 bg-white z-10 py-2">
            <div className="w-[45%] text-center">
              <span className="font-bold text-lg px-4 py-2 rounded-lg" 
                    style={{ backgroundColor: `${matchData.homeTeamColor}20`, color: matchData.homeTeamColor }}>
                🏠 {matchData.homeTeamName}
              </span>
            </div>
            <div className="w-[10%] text-center text-gray-400 text-sm font-medium">
              TEMPS
            </div>
            <div className="w-[45%] text-center">
              <span className="font-bold text-lg px-4 py-2 rounded-lg"
                    style={{ backgroundColor: `${matchData.awayTeamColor}20`, color: matchData.awayTeamColor }}>
                {matchData.awayTeamName} 🚌
              </span>
            </div>
          </div>

          {/* Timeline */}
          <div className="relative" style={{ minHeight: `${Math.max(600, filteredEvents.length * 80 + 200)}px` }}>
            {/* Central line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 bg-gradient-to-b from-green-400 via-gray-300 to-red-400 h-full rounded-full shadow-sm"></div>

            {/* Start marker */}
            <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20" style={{ top: '0%' }}>
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2">
                <span>🚀</span> DÉBUT 0:00
              </div>
            </div>

            {/* Half Time marker */}
            {halfTimeEvent && (
              <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20" 
                   style={{ top: `${getPositionPercent(halfTimeEvent.time)}%` }}>
                <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-5 py-3 rounded-xl text-sm font-bold shadow-lg text-center">
                  <div className="flex items-center gap-2 justify-center">⏸️ MI-TEMPS</div>
                  <div className="text-2xl font-bold mt-1">{halfTimeScore.home} - {halfTimeScore.away}</div>
                  <div className="text-xs opacity-80 mt-1">⏱️ {formatTime(halfTimeEvent.time)}</div>
                </div>
              </div>
            )}

            {/* Full Time marker */}
            {fullTimeEvent && (
              <div className="absolute left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20" 
                   style={{ top: `${getPositionPercent(fullTimeEvent.time)}%` }}>
                <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-5 py-3 rounded-xl text-sm font-bold shadow-lg text-center">
                  <div className="flex items-center gap-2 justify-center">🏁 FIN DU MATCH</div>
                  <div className="text-2xl font-bold mt-1">{finalScore.home} - {finalScore.away}</div>
                  <div className="text-xs opacity-80 mt-1">⏱️ {formatTime(fullTimeEvent.time)}</div>
                </div>
              </div>
            )}

            {/* Time markers on the side */}
            {timeMarkers.map((time, idx) => (
              <div key={idx} className="absolute left-0 flex items-center z-10" 
                   style={{ top: `${getPositionPercent(time)}%`, transform: 'translateY(-50%)' }}>
                <div className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-r-lg border-l-2 border-gray-300">
                  {formatTime(time)}
                </div>
              </div>
            ))}

            {/* Events */}
            {filteredEvents.map((event) => {
              const isHome = event.team === 'HOME';
              const position = getPositionPercent(event.time);
              const colors = getEventColor(event.type);
              
              return (
                <div
                  key={event.id}
                  className="absolute w-full"
                  style={{ top: `${position}%`, transform: 'translateY(-50%)' }}
                >
                  <div className={`flex items-center ${isHome ? '' : 'flex-row-reverse'}`}>
                    {/* Event card - HOME side or AWAY side */}
                    <div className={`${isHome ? 'pr-2 pl-4' : 'pl-2 pr-4'} ${isHome ? 'w-[45%]' : 'w-[45%]'}`}>
                      <div 
                        className={`${colors.bg} ${colors.border} ${colors.text} border-2 rounded-xl px-3 py-3 shadow-md 
                                   hover:shadow-lg hover:scale-105 transition-all duration-200 cursor-pointer
                                   ${isHome ? 'ml-auto' : 'mr-auto'} max-w-[280px]`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getEventIcon(event.type)}</span>
                          <div className="flex-1">
                            <div className="font-bold text-sm">{event.type}</div>
                            {event.detail && <div className="text-xs opacity-75">{event.detail}</div>}
                            {event.points && (
                              <div className="font-bold text-green-600 text-lg">+{event.points} pts</div>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 font-mono bg-white/50 px-2 py-1 rounded">
                            {formatTime(event.time)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Center - Time and dot */}
                    <div className="w-[10%] flex justify-center">
                      <div 
                        className="w-5 h-5 rounded-full border-3 shadow-lg z-10 relative"
                        style={{ 
                          backgroundColor: event.team === 'HOME' ? matchData.homeTeamColor : matchData.awayTeamColor,
                          borderWidth: '3px',
                          borderStyle: 'solid',
                          borderColor: 'white',
                          boxShadow: `0 0 0 2px ${event.team === 'HOME' ? matchData.homeTeamColor : matchData.awayTeamColor}`
                        }}
                      >
                        {/* Pulse animation */}
                        <div 
                          className="absolute inset-0 rounded-full animate-ping opacity-30"
                          style={{ backgroundColor: event.team === 'HOME' ? matchData.homeTeamColor : matchData.awayTeamColor }}
                        ></div>
                      </div>
                    </div>

                    {/* Empty space for the other side */}
                    <div className="w-[45%]"></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary stats */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 text-center border border-orange-200">
          <div className="text-3xl font-bold text-orange-600">{homePenalties}</div>
          <div className="text-sm text-gray-600 mt-1">🏉 Pénalités {matchData.homeTeamName}</div>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 text-center border border-orange-200">
          <div className="text-3xl font-bold text-orange-600">{awayPenalties}</div>
          <div className="text-sm text-gray-600 mt-1">🏉 Pénalités {matchData.awayTeamName}</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 text-center border border-yellow-200">
          <div className="text-3xl font-bold text-yellow-600">{homeCards}</div>
          <div className="text-sm text-gray-600 mt-1">🟨 Cartons {matchData.homeTeamName}</div>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 text-center border border-yellow-200">
          <div className="text-3xl font-bold text-yellow-600">{awayCards}</div>
          <div className="text-sm text-gray-600 mt-1">🟨 Cartons {matchData.awayTeamName}</div>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
