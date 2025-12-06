export type League = 'Premier League' | 'La Liga' | 'Bundesliga';

export interface Team {
  id: string;
  name: string;
  shortName: string;
  logo: string;
  league: League;
}

export interface TeamDetails {
  rank: number;
  points: number;
  form: string[]; // Array of "W", "D", "L"
  lastMatches: {
    opponent: string;
    score: string; // "2-1"
    result: 'W' | 'D' | 'L';
    date: string;
    league: string;
  }[];
  nextMatches: {
    opponent: string;
    date: string;
    time: string;
    league: string;
  }[];
}

export interface User {
  id: string;
  username: string; // Unique identifier (handle)
  displayName: string; // Visible name
  password?: string; // Optional password for authentication
  avatar: string;
  banner?: string; // Optional banner image URL
  city: string;
  bio: string;
  points: number;
  supportedTeams: Record<League, string>; // Team IDs
  friends: string[]; // User IDs
  isCurrentUser?: boolean;
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  // Fallback names if IDs don't match known teams
  homeTeamName?: string;
  awayTeamName?: string;
  startTime: string; // ISO string
  league: League;
  status: 'UPCOMING' | 'LIVE' | 'FINISHED';
  score: { home: number; away: number };
  venue: string;
  minute?: number;
}

export interface Bet {
  id: string;
  matchId: string;
  userId: string;
  type: 'WINNER' | 'SCORER';
  selection: string; // Team ID or Player Name
  amount: number;
  potentialWin: number;
  status: 'PENDING' | 'WON' | 'LOST';
}

export interface SharedContent {
  type: 'MATCH' | 'MESSAGE';
  match?: Match;
  originalMessage?: {
    text: string;
    author: string;
    date: string;
  };
}

export interface Message {
  id: string;
  userId: string;
  matchId?: string; // If undefined, it's a DM
  conversationId?: string; // For DMs
  text: string;
  timestamp: string;
  scope: 'WORLD' | 'FRIENDS' | 'DM';
  sharedContent?: SharedContent;
}

export interface Conversation {
  id: string;
  participants: string[]; // User IDs
  lastMessage: string;
  lastMessageTime: string;
  type: 'GROUP' | 'DM';
  name?: string; // For groups
}