import { MatchEvent, MatchData, PenaltyByType, PenaltyByPeriod, PenaltySeries, AdvantageStats, KPIMetric } from '../types/match';

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}'${secs.toString().padStart(2, '0')}"`;
};

export const formatTimeShort = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  return `${mins}'`;
};

export const getHalfTime = (events: MatchEvent[]): number | null => {
  const htEvent = events.find(e => e.type === 'Half Time');
  return htEvent ? htEvent.time : null;
};

export const getFullTime = (events: MatchEvent[]): number | null => {
  const ftEvent = events.find(e => e.type === 'Full Time');
  return ftEvent ? ftEvent.time : null;
};

export const getPenaltiesByType = (events: MatchEvent[]): PenaltyByType[] => {
  const penalties = events.filter(e => e.type === 'Penalty Conceded');
  const typeMap = new Map<string, { home: number; away: number }>();

  penalties.forEach(p => {
    const detail = p.detail || 'Autre';
    if (!typeMap.has(detail)) {
      typeMap.set(detail, { home: 0, away: 0 });
    }
    const current = typeMap.get(detail)!;
    if (p.team === 'HOME') current.home++;
    else if (p.team === 'AWAY') current.away++;
  });

  return Array.from(typeMap.entries()).map(([type, counts]) => ({
    type,
    home: counts.home,
    away: counts.away,
    total: counts.home + counts.away,
  })).sort((a, b) => b.total - a.total);
};

export const getPenaltiesByPeriod = (events: MatchEvent[], matchDuration: number): PenaltyByPeriod[] => {
  const penalties = events.filter(e => e.type === 'Penalty Conceded');
  const periods: PenaltyByPeriod[] = [];
  const periodSize = 10 * 60; // 10 minutes

  const numPeriods = Math.ceil(matchDuration / periodSize);

  for (let i = 0; i < numPeriods; i++) {
    const startMinute = i * 10;
    const endMinute = (i + 1) * 10;
    const startTime = i * periodSize;
    const endTime = (i + 1) * periodSize;

    const periodPenalties = penalties.filter(p => p.time >= startTime && p.time < endTime);

    periods.push({
      period: `${startMinute}-${endMinute}`,
      startMinute,
      endMinute,
      home: periodPenalties.filter(p => p.team === 'HOME').length,
      away: periodPenalties.filter(p => p.team === 'AWAY').length,
    });
  }

  return periods;
};

export const getPenaltiesCumulative = (events: MatchEvent[], matchDuration: number): any[] => {
  const penalties = events.filter(e => e.type === 'Penalty Conceded');
  const periodSize = 10 * 60;
  const numPeriods = Math.ceil(matchDuration / periodSize);
  const result: any[] = [];

  let homeCumulative = 0;
  let awayCumulative = 0;

  for (let i = 0; i < numPeriods; i++) {
    const startMinute = i * 10;
    const endMinute = (i + 1) * 10;
    const startTime = i * periodSize;
    const endTime = (i + 1) * periodSize;

    const periodPenalties = penalties.filter(p => p.time >= startTime && p.time < endTime);
    homeCumulative += periodPenalties.filter(p => p.team === 'HOME').length;
    awayCumulative += periodPenalties.filter(p => p.team === 'AWAY').length;

    result.push({
      period: `${startMinute}-${endMinute}`,
      home: homeCumulative,
      away: awayCumulative,
    });
  }

  return result;
};

export const detectPenaltySeries = (events: MatchEvent[]): PenaltySeries[] => {
  const penalties = events.filter(e => e.type === 'Penalty Conceded');
  const cards = events.filter(e =>
    e.type === 'Yellow Card' ||
    e.type === 'Red Card' ||
    e.type === 'White Card'
  );

  const series: PenaltySeries[] = [];

  const analyzeTeam = (team: 'HOME' | 'AWAY') => {
    const teamPenalties = penalties.filter(p => p.team === team).sort((a, b) => a.time - b.time);
    const teamCards = cards.filter(c => c.team === team).sort((a, b) => a.time - b.time);

    for (let i = 0; i < teamPenalties.length; i++) {
      const startTime = teamPenalties[i].time;
      const endTime = startTime + 10 * 60; // 10 minutes window

      // Find cards in this window
      const cardInWindow = teamCards.find(c => c.time > startTime && c.time < endTime);

      // If there's a card, the series ends at the card time
      const effectiveEndTime = cardInWindow ? cardInWindow.time : endTime;

      // Count penalties in this window (before card if any)
      const penaltiesInWindow = teamPenalties.filter(p =>
        p.time >= startTime && p.time < effectiveEndTime
      );

      if (penaltiesInWindow.length >= 3) {
        // Check if this series is not already covered
        const existingSeries = series.find(s =>
          s.team === team &&
          s.startTime <= startTime &&
          s.endTime >= startTime
        );

        if (!existingSeries) {
          let severity: 'normal' | 'moderate' | 'high' = 'normal';
          if (penaltiesInWindow.length >= 5 && !cardInWindow) severity = 'high';
          else if (penaltiesInWindow.length >= 4 && !cardInWindow) severity = 'moderate';

          series.push({
            team,
            startTime,
            endTime: effectiveEndTime,
            count: penaltiesInWindow.length,
            severity,
            endedByCard: !!cardInWindow,
          });
        }
      }
    }
  };

  analyzeTeam('HOME');
  analyzeTeam('AWAY');

  return series.sort((a, b) => a.startTime - b.startTime);
};

export const getAdvantageStats = (events: MatchEvent[], halfTime: number | null): AdvantageStats => {
  const advantages = events.filter(e => e.type === 'Advantage');
  const htTime = halfTime || 2400; // Default 40 min if no HT

  let advantageMinus = 0;
  let advantagePlus = 0;
  let advantagePlusPlus = 0;

  advantages.forEach((adv) => {
    const nextEvent = events.find(e => e.time > adv.time && e.id !== adv.id);
    
    if (nextEvent) {
      const timeDiff = nextEvent.time - adv.time;
      const isScore = ['Penalty Kick', 'Penalty Try', 'Try', 'Conversion'].includes(nextEvent.type);

      if (isScore) {
        advantagePlusPlus++;
      } else if (timeDiff <= 45) {
        advantageMinus++;
      } else {
        advantagePlus++;
      }
    } else {
      advantagePlus++;
    }
  });

  return {
    total: advantages.length,
    firstHalf: advantages.filter(a => a.time < htTime).length,
    secondHalf: advantages.filter(a => a.time >= htTime).length,
    advantageMinus,
    advantagePlus,
    advantagePlusPlus,
  };
};

export const getKPIMetrics = (events: MatchEvent[], matchData: MatchData): KPIMetric[] => {
  const penalties = events.filter(e => e.type === 'Penalty Conceded');
  const homePenalties = penalties.filter(p => p.team === 'HOME');
  const awayPenalties = penalties.filter(p => p.team === 'AWAY');

  const cards = events.filter(e =>
    ['Yellow Card', 'Red Card', 'White Card'].includes(e.type)
  );
  const homeCards = cards.filter(c => c.team === 'HOME');
  const awayCards = cards.filter(c => c.team === 'AWAY');

  const scores = events.filter(e =>
    ['Penalty Kick', 'Penalty Try', 'Try', 'Conversion'].includes(e.type)
  );
  const homeScore = scores.filter(s => s.team === 'HOME').reduce((sum, s) => sum + (s.points || 0), 0);
  const awayScore = scores.filter(s => s.team === 'AWAY').reduce((sum, s) => sum + (s.points || 0), 0);

  const halfTime = getHalfTime(events);
  const htPenalties = penalties.filter(p => halfTime && p.time < halfTime);
  const series = detectPenaltySeries(events);

  return [
    {
      label: 'Pénalités totales',
      value: penalties.length,
      subValue: `${homePenalties.length} - ${awayPenalties.length}`,
      color: 'blue',
    },
    {
      label: 'Cartons',
      value: cards.length,
      subValue: `Domicile: ${homeCards.length} | Visiteurs: ${awayCards.length}`,
      color: cards.length > 4 ? 'red' : 'yellow',
    },
    {
      label: 'Score final',
      value: `${homeScore} - ${awayScore}`,
      subValue: `${matchData.homeTeamName} vs ${matchData.awayTeamName}`,
      color: 'green',
    },
    {
      label: 'Pénalités 1ère MT',
      value: htPenalties.length,
      subValue: `${((htPenalties.length / penalties.length) * 100).toFixed(0)}% du total`,
      color: 'purple',
    },
    {
      label: 'Séries détectées',
      value: series.length,
      subValue: series.filter(s => s.severity === 'high').length > 0 ? `${series.filter(s => s.severity === 'high').length} série(s) critique(s)` : 'Pas de série critique',
      color: series.some(s => s.severity === 'high') ? 'red' : 'green',
    },
    {
      label: 'Fréquence pénalités',
      value: `${(penalties.length / 80).toFixed(2)}/min`,
      subValue: 'Moyenne sur 80 min',
      color: 'orange',
    },
  ];
};

export const getScoreEvolution = (events: MatchEvent[]): { time: number; home: number; away: number }[] => {
  const scoreEvents = events.filter(e =>
    ['Penalty Kick', 'Penalty Try', 'Try', 'Conversion'].includes(e.type) && e.points
  ).sort((a, b) => a.time - b.time);

  const evolution: { time: number; home: number; away: number }[] = [{ time: 0, home: 0, away: 0 }];
  let homeScore = 0;
  let awayScore = 0;

  scoreEvents.forEach(event => {
    if (event.team === 'HOME') homeScore += event.points || 0;
    else if (event.team === 'AWAY') awayScore += event.points || 0;
    evolution.push({ time: event.time, home: homeScore, away: awayScore });
  });

  return evolution;
};

export const getTimelineEvents = (events: MatchEvent[]): MatchEvent[] => {
  return events.filter(e =>
    e.type === 'Penalty Conceded' ||
    e.type === 'Yellow Card' ||
    e.type === 'Red Card' ||
    e.type === 'White Card' ||
    e.type === 'Penalty Kick' ||
    e.type === 'Penalty Try' ||
    e.type === 'Try' ||
    e.type === 'Conversion' ||
    e.type === 'Half Time' ||
    e.type === 'Full Time'
  ).sort((a, b) => a.time - b.time);
};

export const exportToPDF = async (matchData: MatchData, events: MatchEvent[]) => {
  const { default: jsPDF } = await import('jspdf');
  await import('jspdf-autotable');

  const doc = new jsPDF('landscape', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  // Title
  doc.setFontSize(20);
  doc.setTextColor(40);
  doc.text('Analyse du Match - Rugby', pageWidth / 2, 15, { align: 'center' });

  // Match info
  doc.setFontSize(12);
  doc.text(`${matchData.homeTeamName} vs ${matchData.awayTeamName}`, pageWidth / 2, 25, { align: 'center' });
  doc.setFontSize(10);
  doc.text(`Date: ${matchData.matchDate} | Arbitre: ${matchData.refereeName} | Niveau: ${matchData.matchLevel}`, pageWidth / 2, 32, { align: 'center' });

  // Penalties by type table
  doc.setFontSize(14);
  doc.text('Pénalités par type', 14, 45);

  const penaltiesByType = getPenaltiesByType(events);
  (doc as any).autoTable({
    startY: 50,
    head: [['Type de faute', 'Domicile', 'Visiteurs', 'Total']],
    body: penaltiesByType.map(p => [p.type, p.home, p.away, p.total]),
    theme: 'striped',
    headStyles: { fillColor: [59, 130, 246] },
  });

  // Penalties by period
  const lastY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(14);
  doc.text('Pénalités par période (10 min)', 14, lastY);

  const halfTime = getHalfTime(events);
  const fullTime = getFullTime(events) || 4800;
  const penaltiesByPeriod = getPenaltiesByPeriod(events, fullTime);

  (doc as any).autoTable({
    startY: lastY + 5,
    head: [['Période', 'Domicile', 'Visiteurs', 'Total']],
    body: penaltiesByPeriod.map(p => [`${p.period} min`, p.home, p.away, p.home + p.away]),
    theme: 'striped',
    headStyles: { fillColor: [34, 197, 94] },
  });

  // Series
  doc.addPage();
  doc.setFontSize(14);
  doc.text('Séries de pénalités', 14, 15);

  const series = detectPenaltySeries(events);
  (doc as any).autoTable({
    startY: 20,
    head: [['Équipe', 'Début', 'Fin', 'Nombre', 'Sévérité', 'Terminé par carton']],
    body: series.map(s => [
      s.team === 'HOME' ? matchData.homeTeamName : matchData.awayTeamName,
      formatTime(s.startTime),
      formatTime(s.endTime),
      s.count,
      s.severity === 'high' ? 'Élevé' : s.severity === 'moderate' ? 'Modéré' : 'Normal',
      s.endedByCard ? 'Oui' : 'Non',
    ]),
    theme: 'striped',
    headStyles: { fillColor: [239, 68, 68] },
  });

  // Advantage stats
  const advantageStats = getAdvantageStats(events, halfTime);
  const seriesLastY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(14);
  doc.text('Analyse des avantages', 14, seriesLastY);

  (doc as any).autoTable({
    startY: seriesLastY + 5,
    head: [['Métrique', 'Valeur']],
    body: [
      ['Total avantages', advantageStats.total],
      ['1ère mi-temps', advantageStats.firstHalf],
      ['2ème mi-temps', advantageStats.secondHalf],
      ['Advantage- (retour < 45s)', advantageStats.advantageMinus],
      ['Advantage+ (retour > 45s)', advantageStats.advantagePlus],
      ['Advantage++ (score)', advantageStats.advantagePlusPlus],
    ],
    theme: 'striped',
    headStyles: { fillColor: [168, 85, 247] },
  });

  // Events detail
  doc.addPage();
  doc.setFontSize(14);
  doc.text('Détail des événements', 14, 15);

  const detailEvents = events.filter(e =>
    ['Penalty Conceded', 'Yellow Card', 'Red Card', 'White Card', 'Penalty Kick', 'Penalty Try', 'Try', 'Conversion'].includes(e.type)
  );

  (doc as any).autoTable({
    startY: 20,
    head: [['Temps', 'Type', 'Équipe', 'Détail', 'Points']],
    body: detailEvents.map(e => [
      formatTime(e.time),
      e.type,
      e.team === 'HOME' ? matchData.homeTeamName : e.team === 'AWAY' ? matchData.awayTeamName : '-',
      e.detail || '-',
      e.points || '-',
    ]),
    theme: 'striped',
    headStyles: { fillColor: [249, 115, 22] },
  });

  doc.save(`analyse-match-${matchData.homeTeamName}-vs-${matchData.awayTeamName}.pdf`);
};
