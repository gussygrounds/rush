import { User, Match, Team, Conversation, Message } from '../types';

// TEAMS
export const TEAMS: Team[] = [
  // --- PREMIER LEAGUE ---
  { id: 't1', name: 'Manchester City', shortName: 'MCI', logo: 'https://crests.football-data.org/65.svg', league: 'Premier League' },
  { id: 't2', name: 'Arsenal', shortName: 'ARS', logo: 'https://crests.football-data.org/57.svg', league: 'Premier League' },
  { id: 't3', name: 'Liverpool', shortName: 'LIV', logo: 'https://crests.football-data.org/64.svg', league: 'Premier League' },
  { id: 't4', name: 'Aston Villa', shortName: 'AVL', logo: 'https://crests.football-data.org/58.svg', league: 'Premier League' },
  { id: 't5', name: 'Tottenham Hotspur', shortName: 'TOT', logo: 'https://crests.football-data.org/73.svg', league: 'Premier League' },
  { id: 't6', name: 'Chelsea', shortName: 'CHE', logo: 'https://crests.football-data.org/61.svg', league: 'Premier League' },
  { id: 't7', name: 'Newcastle United', shortName: 'NEW', logo: 'https://crests.football-data.org/67.svg', league: 'Premier League' },
  { id: 't8', name: 'Manchester United', shortName: 'MUN', logo: 'https://crests.football-data.org/66.svg', league: 'Premier League' },
  { id: 't9', name: 'West Ham United', shortName: 'WHU', logo: 'https://crests.football-data.org/563.svg', league: 'Premier League' },
  { id: 't10', name: 'Crystal Palace', shortName: 'CRY', logo: 'https://crests.football-data.org/354.svg', league: 'Premier League' },
  { id: 't11', name: 'Brighton & Hove Albion', shortName: 'BHA', logo: 'https://crests.football-data.org/397.svg', league: 'Premier League' },
  { id: 't12', name: 'Bournemouth', shortName: 'BOU', logo: 'https://crests.football-data.org/1044.svg', league: 'Premier League' },
  { id: 't13', name: 'Fulham', shortName: 'FUL', logo: 'https://crests.football-data.org/63.svg', league: 'Premier League' },
  { id: 't14', name: 'Wolverhampton', shortName: 'WOL', logo: 'https://crests.football-data.org/76.svg', league: 'Premier League' },
  { id: 't15', name: 'Everton', shortName: 'EVE', logo: 'https://crests.football-data.org/62.svg', league: 'Premier League' },
  { id: 't16', name: 'Brentford', shortName: 'BRE', logo: 'https://crests.football-data.org/402.svg', league: 'Premier League' },
  { id: 't17', name: 'Nottingham Forest', shortName: 'NFO', logo: 'https://crests.football-data.org/351.svg', league: 'Premier League' },
  { id: 't18', name: 'Leicester City', shortName: 'LEI', logo: 'https://crests.football-data.org/338.svg', league: 'Premier League' },
  { id: 't19', name: 'Southampton', shortName: 'SOU', logo: 'https://crests.football-data.org/340.svg', league: 'Premier League' },
  { id: 't20', name: 'Ipswich Town', shortName: 'IPS', logo: 'https://crests.football-data.org/349.svg', league: 'Premier League' },

  // --- LA LIGA ---
  { id: 'l1', name: 'Real Madrid', shortName: 'RMA', logo: 'https://crests.football-data.org/86.svg', league: 'La Liga' },
  { id: 'l2', name: 'Barcelona', shortName: 'BAR', logo: 'https://crests.football-data.org/81.svg', league: 'La Liga' },
  { id: 'l3', name: 'Girona', shortName: 'GIR', logo: 'https://crests.football-data.org/298.svg', league: 'La Liga' },
  { id: 'l4', name: 'Atletico Madrid', shortName: 'ATL', logo: 'https://crests.football-data.org/78.svg', league: 'La Liga' },
  { id: 'l5', name: 'Athletic Club', shortName: 'ATH', logo: 'https://crests.football-data.org/77.svg', league: 'La Liga' },
  { id: 'l6', name: 'Real Sociedad', shortName: 'RSO', logo: 'https://crests.football-data.org/92.svg', league: 'La Liga' },
  { id: 'l7', name: 'Real Betis', shortName: 'BET', logo: 'https://crests.football-data.org/90.svg', league: 'La Liga' },
  { id: 'l8', name: 'Villarreal', shortName: 'VIL', logo: 'https://crests.football-data.org/94.svg', league: 'La Liga' },
  { id: 'l9', name: 'Valencia', shortName: 'VAL', logo: 'https://crests.football-data.org/95.svg', league: 'La Liga' },
  { id: 'l10', name: 'Alaves', shortName: 'ALA', logo: 'https://crests.football-data.org/263.svg', league: 'La Liga' },
  { id: 'l11', name: 'Osasuna', shortName: 'OSA', logo: 'https://crests.football-data.org/79.svg', league: 'La Liga' },
  { id: 'l12', name: 'Getafe', shortName: 'GET', logo: 'https://crests.football-data.org/82.svg', league: 'La Liga' },
  { id: 'l13', name: 'Celta Vigo', shortName: 'CEL', logo: 'https://crests.football-data.org/558.svg', league: 'La Liga' },
  { id: 'l14', name: 'Sevilla', shortName: 'SEV', logo: 'https://crests.football-data.org/559.svg', league: 'La Liga' },
  { id: 'l15', name: 'Mallorca', shortName: 'MAL', logo: 'https://crests.football-data.org/89.svg', league: 'La Liga' },
  { id: 'l16', name: 'Rayo Vallecano', shortName: 'RAY', logo: 'https://crests.football-data.org/87.svg', league: 'La Liga' },
  { id: 'l17', name: 'Las Palmas', shortName: 'LPA', logo: 'https://crests.football-data.org/275.svg', league: 'La Liga' },
  { id: 'l18', name: 'Leganes', shortName: 'LEG', logo: 'https://crests.football-data.org/745.svg', league: 'La Liga' },
  { id: 'l19', name: 'Real Valladolid', shortName: 'VAD', logo: 'https://crests.football-data.org/250.svg', league: 'La Liga' },
  { id: 'l20', name: 'Espanyol', shortName: 'ESP', logo: 'https://crests.football-data.org/80.svg', league: 'La Liga' },

  // --- BUNDESLIGA ---
  { id: 'b1', name: 'Bayer Leverkusen', shortName: 'B04', logo: 'https://crests.football-data.org/3.svg', league: 'Bundesliga' },
  { id: 'b2', name: 'VfB Stuttgart', shortName: 'VFB', logo: 'https://crests.football-data.org/10.svg', league: 'Bundesliga' },
  { id: 'b3', name: 'Bayern Munich', shortName: 'BAY', logo: 'https://crests.football-data.org/5.svg', league: 'Bundesliga' },
  { id: 'b4', name: 'RB Leipzig', shortName: 'RBL', logo: 'https://crests.football-data.org/721.svg', league: 'Bundesliga' },
  { id: 'b5', name: 'Borussia Dortmund', shortName: 'BVB', logo: 'https://crests.football-data.org/4.svg', league: 'Bundesliga' },
  { id: 'b6', name: 'Eintracht Frankfurt', shortName: 'SGE', logo: 'https://crests.football-data.org/19.svg', league: 'Bundesliga' },
  { id: 'b7', name: 'Hoffenheim', shortName: 'TSG', logo: 'https://crests.football-data.org/2.svg', league: 'Bundesliga' },
  { id: 'b8', name: 'Heidenheim', shortName: 'FCH', logo: 'https://crests.football-data.org/44.svg', league: 'Bundesliga' },
  { id: 'b9', name: 'Werder Bremen', shortName: 'SVW', logo: 'https://crests.football-data.org/12.svg', league: 'Bundesliga' },
  { id: 'b10', name: 'Freiburg', shortName: 'SCF', logo: 'https://crests.football-data.org/17.svg', league: 'Bundesliga' },
  { id: 'b11', name: 'Augsburg', shortName: 'FCA', logo: 'https://crests.football-data.org/16.svg', league: 'Bundesliga' },
  { id: 'b12', name: 'Wolfsburg', shortName: 'WOB', logo: 'https://crests.football-data.org/11.svg', league: 'Bundesliga' },
  { id: 'b13', name: 'Mainz 05', shortName: 'M05', logo: 'https://crests.football-data.org/15.svg', league: 'Bundesliga' },
  { id: 'b14', name: 'M\'gladbach', shortName: 'BMG', logo: 'https://crests.football-data.org/18.svg', league: 'Bundesliga' },
  { id: 'b15', name: 'Union Berlin', shortName: 'FCU', logo: 'https://crests.football-data.org/28.svg', league: 'Bundesliga' },
  { id: 'b16', name: 'Bochum', shortName: 'BOC', logo: 'https://crests.football-data.org/36.svg', league: 'Bundesliga' },
  { id: 'b17', name: 'St. Pauli', shortName: 'STP', logo: 'https://crests.football-data.org/38.svg', league: 'Bundesliga' },
  { id: 'b18', name: 'Holstein Kiel', shortName: 'KSV', logo: 'https://crests.football-data.org/720.svg', league: 'Bundesliga' },
];

export const CURRENT_USER_ID = 'u1';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    username: 'RushFanatic',
    displayName: 'The Rush King ⚽',
    password: 'password',
    avatar: 'https://ui-avatars.com/api/?name=R+F&background=random',
    city: 'London',
    bio: 'Football is life. City till I die.',
    points: 1250,
    supportedTeams: { 'Premier League': 't1', 'La Liga': 'l1', 'Bundesliga': 'b3' },
    friends: ['u2', 'u3'],
    isCurrentUser: true,
  },
  {
    id: 'u2',
    username: 'GoalHunter',
    displayName: 'Goal Hunter',
    password: 'password',
    avatar: 'https://ui-avatars.com/api/?name=G+H&background=random',
    city: 'Madrid',
    bio: 'Hala Madrid!',
    points: 890,
    supportedTeams: { 'Premier League': 't2', 'La Liga': 'l1', 'Bundesliga': 'b3' },
    friends: ['u1'],
  },
  {
    id: 'u3',
    username: 'Kloppite',
    displayName: 'Klopp\'s Disciple',
    password: 'password',
    avatar: 'https://ui-avatars.com/api/?name=K+L&background=random',
    city: 'Liverpool',
    bio: 'YNWA',
    points: 1500,
    supportedTeams: { 'Premier League': 't3', 'La Liga': 'l2', 'Bundesliga': 'b3' },
    friends: ['u1'],
  }
];

export const MOCK_MATCHES: Match[] = [
  {
    id: 'm1',
    homeTeamId: 't1',
    awayTeamId: 't2',
    startTime: new Date().toISOString(),
    league: 'Premier League',
    status: 'LIVE',
    score: { home: 2, away: 1 },
    venue: 'Etihad Stadium',
    minute: 76,
  },
  {
    id: 'm2',
    homeTeamId: 'l1',
    awayTeamId: 'l2',
    startTime: new Date(Date.now() + 86400000).toISOString(),
    league: 'La Liga',
    status: 'UPCOMING',
    score: { home: 0, away: 0 },
    venue: 'Santiago Bernabéu',
  },
  {
    id: 'm3',
    homeTeamId: 't3',
    awayTeamId: 'b3',
    startTime: new Date(Date.now() + 172800000).toISOString(),
    league: 'Premier League', // Simulation of UCL or friendly if cross league
    status: 'UPCOMING',
    score: { home: 0, away: 0 },
    venue: 'Anfield',
  },
  // Added Finished Matches for Past Tab
  {
    id: 'm4',
    homeTeamId: 't6',
    awayTeamId: 't4',
    startTime: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
    league: 'Premier League',
    status: 'FINISHED',
    score: { home: 3, away: 1 },
    venue: 'Stamford Bridge',
  },
  {
    id: 'm5',
    homeTeamId: 'b1',
    awayTeamId: 'b5',
    startTime: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    league: 'Bundesliga',
    status: 'FINISHED',
    score: { home: 2, away: 2 },
    venue: 'BayArena',
  }
];

export const MOCK_CONVERSATIONS: Conversation[] = [
    {
        id: 'c1',
        participants: ['u1', 'u2'],
        lastMessage: 'Did you see that goal??',
        lastMessageTime: new Date().toISOString(),
        type: 'DM'
    },
    {
        id: 'c2',
        participants: ['u1', 'u2', 'u3'],
        name: 'Weekend Tippers',
        lastMessage: 'I am tipping City',
        lastMessageTime: new Date().toISOString(),
        type: 'GROUP'
    }
];

export const MOCK_MESSAGES: Message[] = [
    {
        id: 'msg1',
        userId: 'u2',
        matchId: 'm1',
        text: 'Arsenal is playing well despite the score',
        timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        scope: 'WORLD'
    },
    {
        id: 'msg2',
        userId: 'u3',
        matchId: 'm1',
        text: 'City looks shaky at the back',
        timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(),
        scope: 'WORLD'
    }
];

export const getTeam = (id: string): Team | undefined => TEAMS.find(t => t.id === id);
export const getUser = (id: string): User | undefined => MOCK_USERS.find(u => u.id === id);

// Improved fuzzy matching for teams
export const findTeamByName = (name: string): Team | undefined => {
    if (!name) return undefined;
    const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    const search = normalize(name);
    // 1. Exact match (normalized)
    // 2. Contains match
    // 3. Short name match
    return TEAMS.find(t => {
        const tName = normalize(t.name);
        return tName === search || tName.includes(search) || search.includes(tName) || normalize(t.shortName) === search;
    });
};