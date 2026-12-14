export type TabId = 'Dashboard' | 'Matches' | 'Players' | 'Withdrawals' | 'Settings';

export type MatchMode = 'Solo' | 'Duo' | 'Squad' | 'Clash Squad';
export type MatchMap = 'Bermuda' | 'Purgatory' | 'Kalahari' | 'Alpine' | 'Nexterra';

export interface TournamentMatch {
  id: number;
  code: string;
  title: string;
  mode: MatchMode;
  map: MatchMap;
  prize: number;
  fee: number;
  time: string;
  slots: number;
  joined: number;
  room: string;
  pass: string;
  winner: string;
  done: boolean;
}

export interface PlayerRecord {
  id: number;
  ign: string;
  uid: string;
  wins: number;
  banned: boolean;
}

export type WithdrawalStatus = 'Pending' | 'Paid' | 'Rejected';

export interface WithdrawalRecord {
  id: number;
  pid: number;
  amt: number;
  upi: string;
  st: WithdrawalStatus;
  ref: string;
}

export interface BattleZoneData {
  matches: TournamentMatch[];
  players: PlayerRecord[];
  pay: WithdrawalRecord[];
  wa: string;
  rules: string;
}
