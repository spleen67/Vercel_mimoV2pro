export interface MatchEvent {
  id: string;
  time: number;
  type: string;
  team?: 'HOME' | 'AWAY';
  detail?: string;
  points?: number;
}

export interface MatchData {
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

export interface PenaltyByType {
  type: string;
  home: number;
  away: number;
  total: number;
}

export interface PenaltyByPeriod {
  period: string;
  startMinute: number;
  endMinute: number;
  home: number;
  away: number;
}

export interface PenaltySeries {
  team: 'HOME' | 'AWAY';
  startTime: number;
  endTime: number;
  count: number;
  severity: 'normal' | 'moderate' | 'high';
  endedByCard: boolean;
}

export interface AdvantageStats {
  total: number;
  firstHalf: number;
  secondHalf: number;
  advantageMinus: number;
  advantagePlus: number;
  advantagePlusPlus: number;
}

export interface KPIMetric {
  label: string;
  value: string | number;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
}
