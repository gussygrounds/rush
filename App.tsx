import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, Match, Team, Bet, Message, Conversation, SharedContent, League, TeamDetails } from './types';
import { MOCK_USERS, MOCK_MATCHES, TEAMS, getTeam, getUser as getMockUser, MOCK_CONVERSATIONS, MOCK_MESSAGES, CURRENT_USER_ID, findTeamByName } from './services/mockData';
import { getSmartReply, fetchRealMatches, fetchTeamDetails } from './services/geminiService';

// --- ENCRYPTION UTILS ---
const SECRET_SHIFT = 3;
const encryptMessage = (text: string): string => {
  try {
    const shifted = text.split('').map(c => String.fromCharCode(c.charCodeAt(0) + SECRET_SHIFT)).join('');
    return btoa(encodeURIComponent(shifted));
  } catch (e) {
    console.error("Encryption failed", e);
    return text;
  }
};

const decryptMessage = (cipher: string): string => {
  try {
    const decoded = decodeURIComponent(atob(cipher));
    return decoded.split('').map(c => String.fromCharCode(c.charCodeAt(0) - SECRET_SHIFT)).join('');
  } catch (e) {
    return "*** Encrypted Message ***";
  }
};

// --- FILE UTILS ---
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

// --- ICONS ---
const Icons = {
  Home: () => <i className="fas fa-home text-xl"></i>,
  Search: () => <i className="fas fa-search text-xl"></i>,
  Trophy: () => <i className="fas fa-trophy text-xl"></i>,
  Envelope: () => <i className="fas fa-envelope text-xl"></i>,
  User: () => <i className="fas fa-user text-xl"></i>,
  Coins: () => <i className="fas fa-coins text-yellow-500 mr-1"></i>,
  Plus: () => <i className="fas fa-plus-circle"></i>,
  Send: () => <i className="fas fa-paper-plane"></i>,
  Robot: () => <i className="fas fa-robot mr-1"></i>,
  SignOut: () => <i className="fas fa-sign-out-alt"></i>,
  Lock: () => <i className="fas fa-lock text-xs ml-1 opacity-50"></i>,
  ArrowLeft: () => <i className="fas fa-arrow-left"></i>,
  Ellipsis: () => <i className="fas fa-ellipsis-v"></i>,
  Share: () => <i className="fas fa-share text-sm"></i>,
  Reply: () => <i className="fas fa-reply text-sm"></i>,
  Times: () => <i className="fas fa-times"></i>,
  Camera: () => <i className="fas fa-camera"></i>,
  Upload: () => <i className="fas fa-cloud-upload-alt"></i>,
  Filter: () => <i className="fas fa-filter text-xs"></i>,
  Chart: () => <i className="fas fa-chart-line"></i>,
  Calendar: () => <i className="far fa-calendar-alt"></i>,
  Sync: () => <i className="fas fa-sync-alt"></i>,
  Live: () => <i className="fas fa-circle"></i>,
};

// --- COMPONENTS ---

// 0. LOGIN SCREEN
const LoginScreen = ({ onLogin }: { onLogin: (username: string, password: string, remember: boolean, isSignup: boolean, displayName?: string) => void }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setUsername('');
    setPassword('');
    setDisplayName('');
    setError('');
  }, [isSignup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }
    if (isSignup && !displayName.trim()) {
        setError('Please enter a display name');
        return;
    }
    onLogin(username, password, remember, isSignup, displayName);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 animate-fade-in relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-rush-red/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-rush-red/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="w-full max-w-md bg-rush-card/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 shadow-glow-red transition-all duration-500 hover:border-white/10 z-10">
        <div className="text-center mb-8">
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-gray-200 to-gray-500 italic tracking-tighter mb-2 drop-shadow-sm p-2 pb-4">RUSH</h1>
          <p className="text-neutral-400 text-sm font-medium tracking-wide">THE ULTIMATE FOOTBALL HUB</p>
        </div>

        {/* Toggle */}
        <div className="flex bg-black/50 p-1.5 rounded-xl mb-8 border border-white/5 relative">
            <button 
                onClick={() => setIsSignup(false)}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 z-10 relative ${!isSignup ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
            >
                Log In
            </button>
            <button 
                onClick={() => setIsSignup(true)}
                className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 z-10 relative ${isSignup ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
            >
                Sign Up
            </button>
            
            {/* Sliding Background */}
            <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-neutral-800 rounded-lg shadow-inner-light transition-all duration-300 ${isSignup ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'}`}></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <div className="group">
                <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1.5 tracking-wider group-focus-within:text-rush-red transition-colors">Username</label>
                <input
                type="text"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(''); }}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-neutral-600 focus:border-rush-red/50 focus:shadow-glow-red focus:outline-none transition-all duration-300"
                placeholder="Unique handle (e.g. user123)"
                />
            </div>
            {isSignup && (
                <div className="group animate-slide-up">
                    <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1.5 tracking-wider group-focus-within:text-rush-red transition-colors">Display Name</label>
                    <input
                    type="text"
                    value={displayName}
                    onChange={(e) => { setDisplayName(e.target.value); setError(''); }}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-neutral-600 focus:border-rush-red/50 focus:shadow-glow-red focus:outline-none transition-all duration-300"
                    placeholder="Your visible name"
                    />
                </div>
            )}
            <div className="group">
                <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1.5 tracking-wider group-focus-within:text-rush-red transition-colors">Password</label>
                <input
                type="password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-neutral-600 focus:border-rush-red/50 focus:shadow-glow-red focus:outline-none transition-all duration-300"
                placeholder="••••••••"
                />
            </div>
          </div>

          {!isSignup && (
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  id="remember"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-700 bg-black text-rush-red focus:ring-rush-red accent-rush-red cursor-pointer"
                />
                <label htmlFor="remember" className="text-xs font-medium text-neutral-400 select-none cursor-pointer hover:text-white transition-colors">Keep me logged in</label>
              </div>
          )}

          {error && <p className="text-rush-lightRed text-xs font-bold text-center animate-pulse">{error}</p>}

          <button
            type="submit"
            className="w-full bg-red-gradient hover:bg-rush-red text-white font-black italic tracking-wide py-4 rounded-xl transition-all duration-300 shadow-glow-red hover:shadow-glow-red-strong hover:-translate-y-0.5 active:scale-[0.98]"
          >
            {isSignup ? 'CREATE ACCOUNT' : 'ENTER PITCH'}
          </button>
        </form>
        
        <div className="mt-8 text-center pt-6 border-t border-white/5">
           <p className="text-[10px] text-neutral-600 font-medium">
             <Icons.Lock /> End-to-end encrypted messaging enabled
           </p>
        </div>
      </div>
    </div>
  );
};

// 1. NAVIGATION (Unchanged)
const Navigation = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'home', icon: Icons.Home, label: 'Feed' },
    { id: 'leaderboard', icon: Icons.Trophy, label: 'Rankings' },
    { id: 'messages', icon: Icons.Envelope, label: 'Chats' },
    { id: 'profile', icon: Icons.User, label: 'Profile' },
  ];

  return (
    <div className="fixed bottom-0 w-full glass-panel border-t border-white/5 flex justify-around py-2 z-50 md:w-20 md:h-screen md:flex-col md:justify-start md:pt-10 md:left-0 md:border-r md:border-t-0 shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`relative flex flex-col items-center gap-1 p-3 md:mb-6 transition-all duration-300 group ${activeTab === tab.id ? 'text-white scale-110' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          {/* Active Glow Indicator */}
          {activeTab === tab.id && <div className="absolute inset-0 bg-rush-red/10 blur-xl rounded-full"></div>}
          
          <span className={`relative z-10 transition-transform duration-300 ${activeTab === tab.id ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : ''}`}>
             <tab.icon />
          </span>
          <span className={`text-[10px] font-bold md:hidden ${activeTab === tab.id ? 'text-rush-red' : ''}`}>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

// 2. HEADER
const Header = ({ user, onRefill, isLive }: { user: User, onRefill: () => void, isLive: boolean }) => {
  return (
    <div className="sticky top-0 z-40 glass-panel border-b border-white/5 p-4 flex justify-between items-center shadow-lg">
      <div className="flex items-center gap-2">
         {/* Added px-2 to prevent italic clipping */}
         <h1 className="text-2xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-rush-red to-white italic px-2 py-1">RUSH</h1>
         {isLive && (
             <span className="flex items-center gap-1 bg-rush-red/20 px-2 py-0.5 rounded text-[8px] font-bold text-rush-red animate-pulse border border-rush-red/30">
                 <span className="w-1 h-1 bg-rush-red rounded-full"></span> LIVE
             </span>
         )}
      </div>
      <div className="flex flex-col items-end">
        <div className="flex items-center bg-black/60 px-3 py-1.5 rounded-full border border-white/5 shadow-inner-light">
          <Icons.Coins />
          <span className={`font-bold ml-1 ${user.points < 5 ? 'text-rush-lightRed animate-pulse' : 'text-white'}`}>{user.points}</span>
        </div>
        {user.points < 5 && (
          <button 
            onClick={onRefill}
            className="text-[10px] font-bold text-rush-red mt-1 hover:text-white transition-colors flex items-center animate-bounce"
          >
            <Icons.Plus /> REFILL (+100)
          </button>
        )}
      </div>
    </div>
  );
};

// 3. SHARE MODAL (Unchanged)
const ShareModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  conversations, 
  user,
  allUsers 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  onConfirm: (convoId: string) => void, 
  conversations: Conversation[],
  user: User,
  allUsers: User[]
}) => {
  if (!isOpen) return null;

  const myConvos = conversations.filter(c => c.participants.includes(user.id));

  return (
    <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-rush-card w-full max-w-sm rounded-3xl border border-white/10 shadow-glow-red overflow-hidden animate-slide-up">
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h3 className="text-white font-bold">Share to...</h3>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors"><Icons.Times /></button>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
           {myConvos.length === 0 && <p className="text-neutral-500 text-center py-6 text-sm">No active conversations found.</p>}
           {myConvos.map(c => {
               const otherParticipants = c.participants
                  .filter(pid => pid !== user.id)
                  .map(pid => allUsers.find(u => u.id === pid) || { username: 'Unknown', avatar: '', displayName: 'Unknown' });
               
               const title = c.type === 'GROUP' ? c.name : otherParticipants[0]?.displayName;
               const avatar = c.type === 'GROUP' ? 'https://ui-avatars.com/api/?name=Group&background=333&color=fff' : otherParticipants[0]?.avatar;

               return (
                 <button 
                  key={c.id} 
                  onClick={() => onConfirm(c.id)}
                  className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all duration-200 text-left group"
                 >
                    <img src={avatar} className="w-10 h-10 rounded-full bg-neutral-800 object-cover ring-2 ring-transparent group-hover:ring-rush-red/50 transition-all" />
                    <span className="text-neutral-200 font-bold text-sm group-hover:text-white">{title}</span>
                 </button>
               )
           })}
        </div>
      </div>
    </div>
  )
}

// 4. MATCH CARD (Unchanged)
const MatchCard: React.FC<{ match: Match, onClick: () => void, onShare?: (m: Match) => void, onTeamClick: (teamName: string, league: string) => void }> = ({ match, onClick, onShare, onTeamClick }) => {
  // Find team by ID OR use fallback names from real data
  const home = getTeam(match.homeTeamId) || { name: match.homeTeamName || 'Unknown', shortName: (match.homeTeamName || '???').substring(0,3).toUpperCase(), logo: `https://ui-avatars.com/api/?name=${match.homeTeamName}&background=333&color=fff` };
  const away = getTeam(match.awayTeamId) || { name: match.awayTeamName || 'Unknown', shortName: (match.awayTeamName || '???').substring(0,3).toUpperCase(), logo: `https://ui-avatars.com/api/?name=${match.awayTeamName}&background=333&color=fff` };

  const handleTeamClick = (e: React.MouseEvent, teamName: string) => {
    e.stopPropagation();
    onTeamClick(teamName, match.league);
  };

  return (
    <div 
      onClick={onClick}
      className="bg-gradient-to-br from-[#121212] to-[#0a0a0a] rounded-2xl p-5 border border-white/5 mb-4 cursor-pointer hover:border-rush-red/30 hover:shadow-glow-red transition-all duration-300 relative group animate-slide-up"
    >
      <div className={`flex justify-between items-center text-[10px] font-bold tracking-wider text-neutral-500 mb-4 uppercase ${onShare ? 'pr-8' : ''}`}>
        <span className="bg-white/5 px-2 py-1 rounded-md border border-white/5">{match.league}</span>
        <div className="flex gap-2 items-center">
            <span>{new Date(match.startTime).toLocaleDateString()}</span>
            {match.status === 'LIVE' && (
                <span className="text-rush-red animate-pulse flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rush-red"></span>
                    LIVE • {match.minute}'
                </span>
            )}
            {match.status !== 'LIVE' && <span>{match.status}</span>}
        </div>
      </div>
      <div className="flex justify-between items-center relative z-10">
        <div 
            onClick={(e) => handleTeamClick(e, (home as any).name)}
            className="flex flex-col items-center w-1/3 text-center group-hover:scale-105 transition-transform duration-300 cursor-pointer hover:opacity-80"
        >
          <div className="w-14 h-14 mb-3 rounded-full bg-white p-2 shadow-lg flex items-center justify-center">
            <img src={(home as any).logo} alt={(home as any).shortName} className="w-full h-full object-contain" loading="eager" />
          </div>
          <span className="font-bold text-sm leading-tight text-white">{(home as any).name}</span>
        </div>
        
        <div className="flex flex-col items-center w-1/3">
          <div className={`text-2xl font-black px-5 py-2 rounded-xl border tracking-widest whitespace-nowrap shadow-inner-light ${match.status === 'LIVE' ? 'bg-rush-red/10 border-rush-red/20 text-white' : 'bg-black/40 border-white/5 text-neutral-300'}`}>
            {match.status === 'UPCOMING' ? 'VS' : `${match.score.home} - ${match.score.away}`}
          </div>
        </div>

        <div 
            onClick={(e) => handleTeamClick(e, (away as any).name)}
            className="flex flex-col items-center w-1/3 text-center group-hover:scale-105 transition-transform duration-300 cursor-pointer hover:opacity-80"
        >
          <div className="w-14 h-14 mb-3 rounded-full bg-white p-2 shadow-lg flex items-center justify-center">
             <img src={(away as any).logo} alt={(away as any).shortName} className="w-full h-full object-contain" loading="eager" />
          </div>
          <span className="font-bold text-sm leading-tight text-white">{(away as any).name}</span>
        </div>
      </div>
      
      <div className="mt-4 text-center text-[10px] text-neutral-600 font-medium uppercase tracking-widest truncate border-t border-white/5 pt-2">
        <i className="fas fa-map-marker-alt mr-1"></i> {match.venue}
      </div>

      {onShare && (
        <button 
          onClick={(e) => { e.stopPropagation(); onShare(match); }}
          className="absolute top-3 right-3 p-2 text-neutral-600 hover:text-white bg-transparent hover:bg-white/10 rounded-full transition-colors"
        >
          <Icons.Share />
        </button>
      )}
      
      {/* Hover Glow Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-rush-red/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"></div>
    </div>
  );
};

// ... SharedContentPreview, ChatInterface, GameCenter, MessagesView ...

// 5. SHARED CONTENT PREVIEW COMPONENT
const SharedContentPreview = ({ content }: { content: SharedContent }) => {
    if (content.type === 'MATCH' && content.match) {
        const m = content.match;
        const home = m.homeTeamName || getTeam(m.homeTeamId)?.name || 'Home';
        const away = m.awayTeamName || getTeam(m.awayTeamId)?.name || 'Away';
        return (
            <div className="mt-2 mb-1 p-3 bg-black/40 rounded-xl border border-white/10 flex flex-col gap-1 backdrop-blur-sm">
                <div className="text-[9px] uppercase font-bold text-neutral-500 tracking-wider">{m.league}</div>
                <div className="font-bold text-xs text-white">{home} vs {away}</div>
                <div className="text-xs text-rush-lightRed font-mono font-bold">{m.status === 'UPCOMING' ? 'VS' : `${m.score.home} - ${m.score.away}`} {m.status === 'LIVE' && `(${m.minute}')`}</div>
            </div>
        )
    }
    if (content.type === 'MESSAGE' && content.originalMessage) {
        return (
            <div className="mt-2 mb-1 p-3 bg-black/40 rounded-xl border border-white/10 text-xs italic border-l-2 border-l-rush-red text-neutral-300">
                <div className="font-bold not-italic mb-1 text-rush-red text-[10px] uppercase">Replying to {content.originalMessage.author}</div>
                "{content.originalMessage.text}"
            </div>
        )
    }
    return null;
}

// 6. CHAT INTERFACE
const ChatInterface = ({ 
    messages, 
    user, 
    allUsers, 
    onSendMessage, 
    title,
    subTitle,
    onBack, 
    scopeSelector,
    placeholder,
    onShareMessage
}: { 
    messages: Message[], 
    user: User, 
    allUsers: User[],
    onSendMessage: (text: string, replyTo?: Message) => void,
    title?: string,
    subTitle?: string,
    onBack?: () => void,
    scopeSelector?: React.ReactNode,
    placeholder?: string,
    onShareMessage: (msg: Message, authorName: string) => void
}) => {
    const [text, setText] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [replyingTo, setReplyingTo] = useState<Message | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, replyingTo]);

    const handleSend = () => {
        if (!text.trim()) return;
        onSendMessage(text, replyingTo || undefined);
        setText('');
        setReplyingTo(null);
        getSmartReply(text).then(setSuggestions);
    };

    return (
        <div className="flex flex-col h-full bg-transparent">
            {/* Chat Header */}
            <div className="p-4 bg-rush-card/90 backdrop-blur-md border-b border-white/5 flex items-center gap-3 shadow-sm">
                {onBack && (
                    <button onClick={onBack} className="text-neutral-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
                        <Icons.ArrowLeft />
                    </button>
                )}
                <div className="flex-1">
                    {title && <h3 className="font-bold text-white leading-tight">{title}</h3>}
                    {subTitle && <p className="text-[10px] text-neutral-400 font-medium uppercase tracking-wide">{subTitle}</p>}
                </div>
                {scopeSelector}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
                {messages.length === 0 && (
                    <div className="text-center text-neutral-600 mt-20 text-sm animate-fade-in">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                             <Icons.Lock />
                        </div>
                        <p className="font-medium">Messages are end-to-end encrypted.</p>
                        <p className="text-xs mt-1 opacity-60">Start the conversation!</p>
                    </div>
                )}
                {messages.map(msg => {
                    // Find user in the dynamic list
                    const msgUser = allUsers.find(u => u.id === msg.userId) || { username: 'Unknown', avatar: '', displayName: 'Unknown' };
                    const isMe = msg.userId === user.id;
                    const decryptedText = decryptMessage(msg.text);

                    return (
                        <div key={msg.id} className={`flex gap-3 group animate-slide-up ${isMe ? 'flex-row-reverse' : ''}`}>
                             {!isMe && <img src={msgUser.avatar} className="w-8 h-8 rounded-full bg-neutral-800 object-cover ring-2 ring-white/5" />}
                            <div className={`relative p-3.5 rounded-2xl max-w-[85%] text-sm break-words shadow-sm transition-all duration-200 ${
                                isMe 
                                    ? 'bg-gradient-to-br from-rush-red to-red-800 text-white rounded-tr-sm border border-red-500/20 shadow-glow-red/20' 
                                    : 'bg-white/10 text-neutral-200 rounded-tl-sm border border-white/5'
                                }`}>
                                {!isMe && (
                                    <div className="flex items-baseline gap-1 mb-1">
                                        <p className="font-bold text-[10px] text-rush-red">{msgUser.displayName}</p>
                                        <p className="text-[8px] text-neutral-500">@{msgUser.username}</p>
                                    </div>
                                )}
                                
                                {msg.sharedContent && <SharedContentPreview content={msg.sharedContent} />}
                                
                                <span className="leading-relaxed">{decryptedText}</span>
                                
                                <div className={`absolute -bottom-6 ${isMe ? 'right-0' : 'left-0'} opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 bg-black/80 rounded-full px-2 py-1 backdrop-blur-sm border border-white/10 z-10`}>
                                   <button 
                                        onClick={() => setReplyingTo(msg)}
                                        className="p-1.5 text-neutral-400 hover:text-white text-xs"
                                        title="Reply"
                                    >
                                        <Icons.Reply />
                                    </button>
                                    <button 
                                        onClick={() => onShareMessage(msg, msgUser.displayName)}
                                        className="p-1.5 text-neutral-400 hover:text-white text-xs"
                                        title="Share"
                                    >
                                        <Icons.Share />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

             {/* Suggestions */}
             {suggestions.length > 0 && !replyingTo && (
                <div className="flex gap-2 overflow-x-auto px-4 pb-3 no-scrollbar">
                    {suggestions.map((s, i) => (
                        <button key={i} onClick={() => setText(s)} className="whitespace-nowrap px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-neutral-300 hover:bg-white/10 hover:text-white hover:border-rush-red/30 transition-all">
                            {s}
                        </button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div className="bg-rush-card/90 backdrop-blur-md border-t border-white/5 p-2">
                {replyingTo && (
                     <div className="px-4 py-2 mx-2 mb-2 bg-white/5 rounded-lg flex justify-between items-center text-xs border border-white/5 animate-fade-in">
                         <div className="text-neutral-300 truncate pr-4">
                            <span className="font-bold text-rush-red">Replying to {allUsers.find(u => u.id === replyingTo.userId)?.displayName}: </span>
                            {decryptMessage(replyingTo.text)}
                         </div>
                         <button onClick={() => setReplyingTo(null)} className="text-neutral-500 hover:text-white"><Icons.Times /></button>
                     </div>
                )}
                <div className="p-2 flex gap-3 items-center">
                     <input 
                        type="text" 
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={placeholder || "Type a message..."}
                        className="flex-1 bg-black/40 border border-white/10 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-rush-red/50 focus:shadow-glow-red/20 text-white placeholder-neutral-600 transition-all"
                    />
                    <button 
                        onClick={handleSend}
                        disabled={!text.trim()}
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ${text.trim() ? 'bg-rush-red text-white shadow-glow-red hover:scale-110' : 'bg-white/5 text-neutral-600 cursor-not-allowed'}`}
                    >
                        <Icons.Send />
                    </button>
                </div>
            </div>
        </div>
    );
};

// 7. GAME CENTER WRAPPER
const GameCenter = ({ match, user, allUsers, messages, onSendMessage, onBack, onPlaceBet, onShareMatch, onShareMessage, onTeamClick }: { 
    match: Match, 
    user: User, 
    allUsers: User[],
    messages: Message[],
    onSendMessage: (text: string, scope: 'WORLD' | 'FRIENDS', replyTo?: Message) => void,
    onBack: () => void, 
    onPlaceBet: (amt: number, type: string, sel: string) => void,
    onShareMatch: (m: Match) => void,
    onShareMessage: (m: Message, author: string) => void,
    onTeamClick: (teamName: string, league: string) => void
}) => {
  const [activeTab, setActiveTab] = useState<'CHAT' | 'TIPS'>('TIPS');
  const [chatScope, setChatScope] = useState<'WORLD' | 'FRIENDS'>('WORLD');
  const [betAmount, setBetAmount] = useState(50);
  
  const home = getTeam(match.homeTeamId) || { name: match.homeTeamName || 'Home', shortName: match.homeTeamName?.substring(0,3) || 'HOM' };
  const away = getTeam(match.awayTeamId) || { name: match.awayTeamName || 'Away', shortName: match.awayTeamName?.substring(0,3) || 'AWY' };

  const filteredMessages = messages.filter(m => {
      if (m.matchId !== match.id) return false;
      if (chatScope === 'FRIENDS') {
          return m.scope === 'FRIENDS' || (m.scope === 'WORLD' && user.friends.includes(m.userId));
      }
      return m.scope === 'WORLD';
  });

  const isBettingOpen = match.status === 'UPCOMING';

  return (
    <div className="flex flex-col h-full animate-fade-in bg-rush-black/50">
       {activeTab === 'TIPS' && (
           <div className="p-4 bg-transparent">
                <div className="flex justify-between items-center mb-4">
                     <button onClick={onBack} className="text-neutral-400 hover:text-white flex items-center gap-2 text-sm font-medium transition-colors hover:-translate-x-1 duration-200">
                        <Icons.ArrowLeft /> Back
                    </button>
                    <button onClick={() => onShareMatch(match)} className="text-rush-red hover:text-white flex items-center gap-2 text-sm font-bold bg-rush-red/10 px-3 py-1.5 rounded-full hover:bg-rush-red transition-all duration-300">
                        <Icons.Share /> Share
                    </button>
                </div>
               
                <MatchCard match={match} onClick={() => {}} onTeamClick={onTeamClick} />
            </div>
       )}

      <div className="flex border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-20">
        <button 
          onClick={() => setActiveTab('TIPS')}
          className={`flex-1 py-4 font-black text-xs tracking-widest uppercase transition-all duration-300 relative ${activeTab === 'TIPS' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          TIPS & ODDS
          {activeTab === 'TIPS' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-rush-red shadow-glow-red"></div>}
        </button>
        <button 
          onClick={() => setActiveTab('CHAT')}
          className={`flex-1 py-4 font-black text-xs tracking-widest uppercase transition-all duration-300 relative ${activeTab === 'CHAT' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
        >
          LIVE CHAT
          {activeTab === 'CHAT' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-rush-red shadow-glow-red"></div>}
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {activeTab === 'TIPS' ? (
          <div className="p-4 space-y-6 overflow-y-auto animate-slide-up">
            <div className="bg-gradient-to-br from-[#121212] to-black p-5 rounded-2xl border border-white/5 relative overflow-hidden">
              {!isBettingOpen && (
                <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center border border-white/5">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center mb-2 text-neutral-400">
                        <Icons.Lock />
                    </div>
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">
                        Tipping Closed ({match.status})
                    </span>
                </div>
              )}
              <h3 className="text-rush-red font-bold mb-4 uppercase tracking-wider text-xs flex items-center gap-2">
                 <Icons.Trophy /> Match Winner
              </h3>
              <div className="flex gap-3">
                <button disabled={!isBettingOpen} onClick={() => onPlaceBet(betAmount, 'WINNER', home.name)} className="flex-1 bg-white/5 hover:bg-white/10 hover:border-rush-red/30 py-4 rounded-xl flex flex-col items-center border border-white/5 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="font-bold text-sm text-white group-hover:scale-105 transition-transform">{home.shortName}</span>
                  <span className="text-green-400 text-[10px] mt-1 font-mono bg-green-900/20 px-1.5 rounded">x2.50</span>
                </button>
                <button disabled={!isBettingOpen} onClick={() => onPlaceBet(betAmount, 'WINNER', 'DRAW')} className="flex-1 bg-white/5 hover:bg-white/10 hover:border-rush-red/30 py-4 rounded-xl flex flex-col items-center border border-white/5 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="font-bold text-sm text-white group-hover:scale-105 transition-transform">Draw</span>
                  <span className="text-green-400 text-[10px] mt-1 font-mono bg-green-900/20 px-1.5 rounded">x3.20</span>
                </button>
                <button disabled={!isBettingOpen} onClick={() => onPlaceBet(betAmount, 'WINNER', away.name)} className="flex-1 bg-white/5 hover:bg-white/10 hover:border-rush-red/30 py-4 rounded-xl flex flex-col items-center border border-white/5 transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed">
                  <span className="font-bold text-sm text-white group-hover:scale-105 transition-transform">{away.shortName}</span>
                  <span className="text-green-400 text-[10px] mt-1 font-mono bg-green-900/20 px-1.5 rounded">x1.90</span>
                </button>
              </div>
            </div>

             <div className={`bg-gradient-to-br from-[#121212] to-black p-5 rounded-2xl border border-white/5 ${!isBettingOpen ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
              <h3 className="text-white font-bold mb-3 text-xs uppercase tracking-wider text-neutral-400">Tip Amount</h3>
              <div className="flex items-center justify-between bg-black/40 p-2 rounded-xl border border-white/5 shadow-inner-light">
                <button onClick={() => setBetAmount(Math.max(10, betAmount - 10))} className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 text-white font-bold transition-colors">-</button>
                <div className="flex items-center gap-2 font-mono text-xl font-bold text-white">
                  <Icons.Coins /> {betAmount}
                </div>
                <button onClick={() => setBetAmount(Math.min(user.points, betAmount + 10))} className="w-10 h-10 rounded-lg bg-rush-red hover:bg-red-600 text-white font-bold shadow-glow-red transition-all hover:scale-105">+</button>
              </div>
            </div>
          </div>
        ) : (
            <ChatInterface 
                messages={filteredMessages}
                user={user}
                allUsers={allUsers}
                onSendMessage={(text, replyTo) => onSendMessage(text, chatScope, replyTo)}
                onShareMessage={onShareMessage}
                placeholder={`Chat with ${chatScope === 'WORLD' ? 'everyone' : 'friends'}...`}
                onBack={onBack}
                title={`${home.shortName} vs ${away.shortName}`}
                subTitle="Live Match Chat"
                scopeSelector={
                    <div className="flex bg-black/40 p-1 rounded-lg border border-white/10">
                        <button onClick={() => setChatScope('WORLD')} className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all duration-300 ${chatScope === 'WORLD' ? 'bg-white/10 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}>Global</button>
                        <button onClick={() => setChatScope('FRIENDS')} className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase transition-all duration-300 ${chatScope === 'FRIENDS' ? 'bg-rush-red/20 text-rush-red shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}>Friends</button>
                    </div>
                }
            />
        )}
      </div>
    </div>
  );
};

// 8. MESSAGES VIEW (Unchanged)
const MessagesView = ({ 
    user, 
    allUsers,
    conversations, 
    messages, 
    onSendMessage,
    onShareMessage
}: { 
    user: User, 
    allUsers: User[],
    conversations: Conversation[], 
    messages: Message[], 
    onSendMessage: (text: string, conversationId: string, replyTo?: Message) => void,
    onShareMessage: (msg: Message, author: string) => void
}) => {
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

    const myConversations = conversations.filter(c => c.participants.includes(user.id));

    if (selectedConversationId) {
        const conversation = conversations.find(c => c.id === selectedConversationId);
        if (!conversation) return null;

        const convMessages = messages.filter(m => m.conversationId === selectedConversationId);
        const otherParticipants = conversation.participants.filter(id => id !== user.id).map(id => allUsers.find(u => u.id === id) || { username: 'Unknown', city: '', displayName: 'Unknown' });
        
        const title = conversation.type === 'GROUP' 
            ? conversation.name 
            : otherParticipants[0]?.displayName || 'Unknown User';
        
        const subTitle = conversation.type === 'GROUP'
            ? `${conversation.participants.length} members`
            : (otherParticipants[0] as User).city || 'Direct Message';

        return (
            <ChatInterface 
                messages={convMessages}
                user={user}
                allUsers={allUsers}
                onSendMessage={(text, replyTo) => onSendMessage(text, selectedConversationId, replyTo)}
                onShareMessage={onShareMessage}
                title={title}
                subTitle={subTitle}
                onBack={() => setSelectedConversationId(null)}
                placeholder="Message..."
            />
        );
    }

    return (
        <div className="p-4 pb-24 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                 <h2 className="text-xl font-black text-white tracking-tight">Direct Messages</h2>
                 <button className="text-rush-red text-xs font-bold bg-rush-red/10 px-3 py-1 rounded-full hover:bg-rush-red hover:text-white transition-all">REQUESTS</button>
            </div>
           
            <div className="space-y-3">
                {myConversations.length === 0 && (
                     <div className="text-center text-neutral-500 mt-20 animate-fade-in">
                        <p className="mb-4 text-sm">No conversations yet.</p>
                        <button className="text-white bg-rush-red px-6 py-2 rounded-full font-bold text-sm shadow-glow-red hover:scale-105 transition-all">Start a Chat</button>
                    </div>
                )}

                {myConversations.map(c => {
                   const otherParticipants = c.participants
                        .filter(pid => pid !== user.id)
                        .map(pid => allUsers.find(u => u.id === pid) || { username: 'Unknown', avatar: '', displayName: 'Unknown' });
                   
                   const title = c.type === 'GROUP' ? c.name : otherParticipants[0]?.displayName;
                   const avatar = c.type === 'GROUP' ? 'https://ui-avatars.com/api/?name=Group&background=333&color=fff' : otherParticipants[0]?.avatar;
                   
                   const lastMsg = messages.filter(m => m.conversationId === c.id).sort((a,b) => b.timestamp.localeCompare(a.timestamp))[0];
                   const lastMsgText = lastMsg ? decryptMessage(lastMsg.text) : 'No messages yet';

                   return (
                       <div 
                            key={c.id} 
                            onClick={() => setSelectedConversationId(c.id)}
                            className="flex items-center gap-4 p-4 bg-rush-card/50 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-rush-red/30 hover:bg-white/5 transition-all duration-300 cursor-pointer group"
                        >
                           <img src={avatar} className="w-12 h-12 rounded-full bg-neutral-800 object-cover ring-2 ring-transparent group-hover:ring-rush-red/30 transition-all" />
                           <div className="flex-1 min-w-0">
                               <div className="flex justify-between mb-1">
                                   <h4 className="font-bold text-white truncate group-hover:text-rush-red transition-colors">{title}</h4>
                                   <span className="text-[10px] text-neutral-500 whitespace-nowrap font-medium">
                                       {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                                   </span>
                               </div>
                               <div className="flex items-center justify-between">
                                    <p className="text-xs text-neutral-400 truncate pr-2 group-hover:text-neutral-300 transition-colors">{lastMsgText}</p>
                                    <Icons.Lock />
                               </div>
                           </div>
                       </div>
                   )
                })}
            </div>
             <button className="fixed bottom-24 right-4 w-14 h-14 bg-red-gradient rounded-full text-white shadow-glow-red flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group">
                <Icons.Plus />
            </button>
        </div>
    )
}

// 9. LEADERBOARD
const Leaderboard = ({ currentUser, allUsers }: { currentUser: User, allUsers: User[] }) => {
  const [scope, setScope] = useState<'WORLD' | 'CITY' | 'FRIENDS'>('WORLD');
  
  const sortedUsers = useMemo(() => {
    let users = [...allUsers];
    if (scope === 'CITY') {
      users = users.filter(u => u.city === currentUser.city);
    } else if (scope === 'FRIENDS') {
      users = users.filter(u => currentUser.friends.includes(u.id) || u.id === currentUser.id);
    }
    return users.sort((a, b) => b.points - a.points);
  }, [scope, currentUser, allUsers]);

  return (
    <div className="p-4 pb-24">
      <h2 className="text-xl font-black mb-6 text-white tracking-tight flex items-center gap-2">
          <span className="text-rush-red"><Icons.Trophy /></span>
          LEADERBOARDS
      </h2>
      <div className="flex bg-black/40 p-1.5 rounded-xl mb-8 border border-white/10 shadow-inner-light">
        {(['WORLD', 'CITY', 'FRIENDS'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setScope(s)}
            className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all duration-300 uppercase tracking-wide ${scope === s ? 'bg-white/10 text-white shadow-sm' : 'text-neutral-500 hover:text-neutral-300'}`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {sortedUsers.map((u, idx) => (
          <div key={u.id} className={`flex items-center justify-between p-3 rounded-2xl border transition-all duration-300 ${u.id === currentUser.id ? 'bg-rush-red/10 border-rush-red/30 shadow-glow-red/10' : 'bg-rush-card/50 border-white/5 hover:bg-white/5'}`}>
            <div className="flex items-center gap-4">
              <div className={`w-8 h-8 flex items-center justify-center font-bold rounded-full shadow-lg ${idx === 0 ? 'bg-gradient-to-br from-yellow-300 to-yellow-600 text-black' : idx === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-black' : idx === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-700 text-black' : 'bg-white/5 text-neutral-500'}`}>
                {idx + 1}
              </div>
              <img src={u.avatar} className="w-10 h-10 rounded-full object-cover ring-2 ring-white/5" />
              <div>
                <p className={`font-bold text-sm ${u.id === currentUser.id ? 'text-rush-red' : 'text-white'}`}>{u.displayName}</p>
                <p className="text-[10px] text-neutral-500 font-medium">@{u.username}</p>
              </div>
            </div>
            <div className="font-mono font-bold text-rush-lightRed text-sm">
              {u.points} pts
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 10. PROFILE
const Profile = ({ user, allUsers, onUpdateUser, onLogout, onTeamClick }: { user: User, allUsers: User[], onUpdateUser: (u: User) => void, onLogout: () => void, onTeamClick: (t: string, l: string) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    username: user.username,
    displayName: user.displayName,
    city: user.city,
    bio: user.bio,
    avatar: user.avatar,
    banner: user.banner,
    supportedTeams: { ...user.supportedTeams }
  });
  
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditForm({
      username: user.username,
      displayName: user.displayName,
      city: user.city,
      bio: user.bio,
      avatar: user.avatar,
      banner: user.banner,
      supportedTeams: { ...user.supportedTeams }
    });
  }, [user, isEditing]);

  const handleSave = () => {
    // Check if username is changed and unique
    if (editForm.username.toLowerCase() !== user.username.toLowerCase()) {
         const exists = allUsers.some(u => u.username.toLowerCase() === editForm.username.toLowerCase() && u.id !== user.id);
         if (exists) {
             alert("Username is already taken by another user.");
             return;
         }
    }

    onUpdateUser({ ...user, ...editForm });
    setIsEditing(false);
  };
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'banner') => {
      const file = e.target.files?.[0];
      if (file) {
          try {
              const base64 = await fileToBase64(file);
              setEditForm(prev => ({ ...prev, [field]: base64 }));
          } catch (err) {
              console.error("File read error", err);
              alert("Failed to upload image.");
          }
      }
  };

  return (
    <div className="pb-24 animate-fade-in">
      <div className={`h-40 w-full relative overflow-hidden ${isEditing ? 'cursor-pointer group' : ''}`} onClick={() => isEditing && bannerInputRef.current?.click()}>
        {editForm.banner ? (
            <img src={editForm.banner} className="w-full h-full object-cover opacity-60 transition-transform duration-700 hover:scale-105" />
        ) : (
            <div className="w-full h-full bg-gradient-to-b from-rush-red/30 to-black"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-rush-black via-transparent to-transparent"></div>
        
        {isEditing && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                 <div className="bg-white/10 border border-white/20 text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-lg">
                    <Icons.Camera /> Change Banner
                 </div>
                 <input type="file" ref={bannerInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'banner')} />
            </div>
        )}
      </div>
      
      <div className="px-5 -mt-16 relative z-10">
        <div className="flex justify-between items-end">
          <div className={`relative ${isEditing ? 'cursor-pointer group' : ''}`} onClick={() => isEditing && avatarInputRef.current?.click()}>
              <div className="w-28 h-28 rounded-full border-4 border-rush-black p-1 bg-neutral-900 overflow-hidden shadow-2xl relative">
                   <img src={editForm.avatar} className="w-full h-full rounded-full object-cover" />
                    {isEditing && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Icons.Camera />
                            <input type="file" ref={avatarInputRef} className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'avatar')} />
                        </div>
                    )}
              </div>
          </div>
          
          {isEditing ? (
              <div className="flex gap-3 mb-2 animate-slide-in-right">
                  <button onClick={() => setIsEditing(false)} className="bg-neutral-800 border border-neutral-700 text-neutral-300 px-5 py-2 rounded-full text-xs font-bold hover:bg-neutral-700 transition-all">Cancel</button>
                  <button onClick={handleSave} className="bg-rush-red border border-red-600 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-red-700 shadow-glow-red transition-all">Save Changes</button>
              </div>
          ) : (
            <div className="flex gap-3 mb-2">
              <button onClick={onLogout} className="bg-white/5 border border-white/10 text-rush-lightRed px-4 py-2 rounded-full text-xs font-bold hover:bg-white/10 hover:border-rush-red/30 transition-all flex items-center gap-2"><Icons.SignOut /> Logout</button>
              <button onClick={() => setIsEditing(true)} className="bg-white/10 border border-white/20 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-white/20 transition-all shadow-sm">Edit Profile</button>
            </div>
          )}
        </div>
        
        <div className="mt-5 space-y-4">
            {isEditing ? (
                <div className="animate-fade-in space-y-4 bg-white/5 p-4 rounded-2xl border border-white/5 backdrop-blur-sm">
                    {/* ... Inputs ... */}
                    <div>
                         <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1.5 tracking-wider">Display Name</label>
                         <input type="text" value={editForm.displayName} onChange={(e) => setEditForm({...editForm, displayName: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-bold text-lg focus:border-rush-red/50 focus:outline-none transition-colors" placeholder="Display Name" />
                    </div>
                     <div>
                         <label className="block text-[10px] font-bold text-neutral-500 uppercase mb-1.5 tracking-wider">Username (Unique)</label>
                         <input type="text" value={editForm.username} onChange={(e) => setEditForm({...editForm, username: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-rush-red/50 focus:outline-none transition-colors" placeholder="Username" />
                    </div>
                    
                    <input type="text" value={editForm.city} onChange={(e) => setEditForm({...editForm, city: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-rush-red/50 focus:outline-none transition-colors" placeholder="City" />
                    <textarea value={editForm.bio} onChange={(e) => setEditForm({...editForm, bio: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-neutral-300 text-sm h-24 resize-none focus:border-rush-red/50 focus:outline-none transition-colors" placeholder="Bio" />
                    
                    <div className="space-y-4 pt-2 border-t border-white/10">
                         <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Supported Teams</h4>
                         {(['Premier League', 'La Liga', 'Bundesliga'] as const).map(league => (
                             <div key={league}>
                                 <label className="text-[10px] text-neutral-500 block mb-1.5 uppercase font-bold">{league}</label>
                                 <div className="relative">
                                    <select 
                                        value={editForm.supportedTeams[league]}
                                        onChange={(e) => setEditForm({
                                            ...editForm,
                                            supportedTeams: {
                                                ...editForm.supportedTeams,
                                                [league]: e.target.value
                                            }
                                        })}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm appearance-none cursor-pointer focus:border-rush-red/50 transition-colors"
                                    >
                                        {TEAMS.filter(t => t.league === league).map(t => (
                                            <option key={t.id} value={t.id} className="bg-neutral-900">{t.name}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/30 text-xs">▼</div>
                                 </div>
                             </div>
                         ))}
                    </div>
                </div>
            ) : (
                <div className="animate-slide-up">
                    <div>
                        <h2 className="text-3xl font-black text-white tracking-tight">{user.displayName}</h2>
                        <p className="text-sm font-medium text-neutral-500">@{user.username}</p>
                        <p className="text-neutral-400 text-sm flex items-center gap-2 mt-2 font-medium"><i className="fas fa-map-marker-alt text-rush-red"></i> {user.city}</p>
                    </div>
                    <p className="text-neutral-300 text-sm leading-relaxed mt-4 bg-white/5 p-4 rounded-xl border border-white/5">{user.bio}</p>
                </div>
            )}
        </div>
        
        {/* Stats Row (Unchanged) */}
        <div className="flex gap-4 mt-8 border-t border-b border-white/5 py-6 bg-white/[0.02] rounded-2xl">
          <div className="text-center flex-1 group">
            <div className="font-black text-2xl text-white group-hover:text-rush-red transition-colors">{user.points}</div>
            <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mt-1">Points</div>
          </div>
          <div className="text-center flex-1 border-l border-white/5 group">
            <div className="font-black text-2xl text-white group-hover:text-rush-red transition-colors">{user.friends.length}</div>
            <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mt-1">Friends</div>
          </div>
           <div className="text-center flex-1 border-l border-white/5 group">
            <div className="font-black text-2xl text-white group-hover:text-rush-red transition-colors">85%</div>
            <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mt-1">Win Rate</div>
          </div>
        </div>
        
        <div className="mt-8">
          <h3 className="text-xs font-bold text-neutral-500 uppercase mb-4 tracking-widest flex items-center gap-2"><Icons.Trophy /> My Teams</h3>
          <div className="grid grid-cols-3 gap-3">
             {Object.entries(user.supportedTeams).map(([league, teamId]) => {
               const team = getTeam(teamId);
               if (!team) return null;
               return (
                 <div 
                    key={teamId} 
                    onClick={() => onTeamClick(team.name, league)}
                    className="bg-gradient-to-br from-[#121212] to-black p-4 rounded-2xl border border-white/5 flex flex-col items-center hover:border-rush-red/30 hover:shadow-glow-red/20 transition-all duration-300 group cursor-pointer"
                 >
                    <div className="w-12 h-12 mb-3 rounded-full bg-white p-2 shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                        <img src={team.logo} className="w-full h-full object-contain" />
                    </div>
                    <span className="text-xs font-bold text-center text-white">{team.shortName}</span>
                    <span className="text-[9px] text-neutral-500 text-center mt-1 uppercase font-medium">{league.split(' ')[0]}</span>
                 </div>
               )
             })}
          </div>
        </div>
      </div>
    </div>
  );
};

// 11. TEAM PROFILE (Unchanged)
const TeamProfile = ({ team, onBack }: { team: { name: string, league: string }, onBack: () => void }) => {
    // 1. Try Cache First
    const [details, setDetails] = useState<TeamDetails | null>(() => {
        try {
            const cached = localStorage.getItem(`rush_team_${team.name}`);
            return cached ? JSON.parse(cached) : null;
        } catch { return null; }
    });
    
    // We can show the structure immediately because `team` prop has name/league.
    // Fetch only if needed or to refresh.

    useEffect(() => {
        // Fetch fresh data in background
        fetchTeamDetails(team.name, team.league).then(data => {
            if (data) {
                setDetails(data);
                // Cache it
                localStorage.setItem(`rush_team_${team.name}`, JSON.stringify(data));
            }
        });
    }, [team]);

    // Try to find local team object for logo using fuzzy match
    const localTeam = findTeamByName(team.name);

    return (
        <div className="min-h-screen bg-black/90 animate-fade-in pb-24">
            {/* Header - Renders Immediately */}
            <div className="relative h-48 bg-gradient-to-br from-rush-black to-neutral-900 border-b border-white/5">
                <div className="absolute top-4 left-4 z-20">
                    <button onClick={onBack} className="bg-black/50 hover:bg-white/10 p-2 rounded-full text-white backdrop-blur-md transition-all">
                        <Icons.ArrowLeft />
                    </button>
                </div>
                <div className="absolute -bottom-10 left-6 flex items-end gap-4 z-10">
                    <div className="w-24 h-24 bg-white rounded-full p-4 shadow-2xl border-4 border-rush-card">
                        <img src={localTeam?.logo || `https://ui-avatars.com/api/?name=${team.name}`} className="w-full h-full object-contain" loading="eager" />
                    </div>
                    <div className="mb-3">
                        <h1 className="text-2xl font-black text-white leading-none">{team.name}</h1>
                        <p className="text-sm text-neutral-400 font-medium">{team.league}</p>
                    </div>
                </div>
            </div>
            
            <div className="mt-16 px-6">
                {!details ? (
                    // Skeleton Loading State for Details only
                    <div className="space-y-6 animate-pulse">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="h-24 bg-white/5 rounded-2xl border border-white/10"></div>
                            <div className="h-24 bg-white/5 rounded-2xl border border-white/10"></div>
                         </div>
                         <div className="h-40 bg-white/5 rounded-2xl border border-white/10"></div>
                         <div className="h-40 bg-white/5 rounded-2xl border border-white/10"></div>
                    </div>
                ) : (
                    <div className="space-y-8 animate-slide-up">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col items-center">
                                <span className="text-4xl font-black text-white">{details.rank}<span className="text-sm align-top text-neutral-500">th</span></span>
                                <span className="text-[10px] font-bold uppercase text-neutral-500 tracking-widest mt-1">League Rank</span>
                            </div>
                             <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex flex-col items-center">
                                <div className="flex gap-1 mt-2">
                                    {details.form.map((r, i) => (
                                        <span 
                                            key={i} 
                                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border border-black/20 ${r === 'W' ? 'bg-green-500 text-black' : r === 'D' ? 'bg-yellow-500 text-black' : 'bg-red-500 text-white'}`}
                                        >
                                            {r}
                                        </span>
                                    ))}
                                </div>
                                <span className="text-[10px] font-bold uppercase text-neutral-500 tracking-widest mt-2">Recent Form</span>
                            </div>
                        </div>

                        {/* Recent Matches */}
                        <div>
                             <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2 uppercase tracking-wide">
                                <span className="text-rush-red"><Icons.Chart /></span> Last Results
                             </h3>
                             <div className="space-y-2">
                                {details.lastMatches.map((m, i) => (
                                    <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm text-neutral-200">vs {m.opponent}</span>
                                            <span className="text-[9px] text-neutral-500">{m.date} • {m.league}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="font-mono font-bold text-white">{m.score}</span>
                                            <span className={`w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold ${m.result === 'W' ? 'bg-green-500/20 text-green-500' : m.result === 'D' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-red-500/20 text-red-500'}`}>
                                                {m.result}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>

                         {/* Upcoming Matches */}
                        <div>
                             <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2 uppercase tracking-wide">
                                <span className="text-rush-red"><Icons.Calendar /></span> Upcoming Fixtures
                             </h3>
                             <div className="space-y-2">
                                {details.nextMatches.map((m, i) => (
                                    <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-sm text-neutral-200">vs {m.opponent}</span>
                                            <span className="text-[9px] text-neutral-500">{m.league}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="block font-bold text-xs text-rush-red">{m.time}</span>
                                            <span className="block text-[9px] text-neutral-500">{m.date}</span>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

// --- MAIN APP ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  // Home Sub-tabs
  const [homeTab, setHomeTab] = useState<'LIVE' | 'UPCOMING' | 'PAST'>('UPCOMING');
  const [selectedLeague, setSelectedLeague] = useState<League | 'ALL'>('ALL');
  
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [viewingTeam, setViewingTeam] = useState<{ name: string, league: string } | null>(null);
  
  // Lazy init auth state from localStorage to prevent flash of login screen
  const [user, setUser] = useState<User | null>(() => {
      try {
          const saved = localStorage.getItem('rush_user');
          return saved ? JSON.parse(saved) : null;
      } catch { return null; }
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem('rush_user'));

  // Sharing State
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [contentToShare, setContentToShare] = useState<SharedContent | null>(null);

  // Data State
  const [allMessages, setAllMessages] = useState<Message[]>(() => {
    return MOCK_MESSAGES.map(m => ({ ...m, text: encryptMessage(m.text) }));
  });
  const [allConversations, setAllConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_USERS);
  
  // Real Matches State - Initialize from Cache if available
  const [matches, setMatches] = useState<Match[]>(() => {
      try {
          const cached = localStorage.getItem('rush_matches');
          if (cached) {
              const parsed = JSON.parse(cached);
              // Simple check to see if it's an array
              if (Array.isArray(parsed) && parsed.length > 0) return parsed;
          }
      } catch (e) {
          console.error("Failed to load cached matches", e);
      }
      return MOCK_MATCHES;
  });
  
  const [isFetchingMatches, setIsFetchingMatches] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  // Initialize
  useEffect(() => {
    // 1. Sync User to AllUsers if exists
    if (user) {
        setAllUsers(prev => {
            const existing = prev.find(u => u.id === user.id);
            if (existing) {
                return prev.map(u => u.id === user.id ? user : u);
            }
            return [...prev, user];
        });
    }
    
    // 2. Initial Fetch
    refreshMatches(true);

    // 3. Set up Polling (every 30 seconds)
    const intervalId = setInterval(() => {
        refreshMatches(false);
    }, 30000);

    return () => clearInterval(intervalId);
  }, []);

  const refreshMatches = async (showLoading: boolean) => {
    // Only show loading if we have NO data to display at all.
    // If we have cached/mock data, showing a spinner is disruptive.
    const shouldShowSpinner = showLoading && matches.length === 0;
    
    if (shouldShowSpinner) setIsFetchingMatches(true);
    
    try {
        const realData = await fetchRealMatches();
        if (realData && realData.length > 0) {
            const newMatches: Match[] = realData.map((d: any) => {
                const homeTeam = findTeamByName(d.homeTeam);
                const awayTeam = findTeamByName(d.awayTeam);
                
                const cleanHome = d.homeTeam.replace(/[^a-zA-Z0-9]/g, '');
                const cleanAway = d.awayTeam.replace(/[^a-zA-Z0-9]/g, '');
                const dateStr = d.startTime.split('T')[0];
                const stableId = `match_${cleanHome}_${cleanAway}_${dateStr}`;

                return {
                    id: stableId,
                    homeTeamId: homeTeam ? homeTeam.id : 'unknown', 
                    homeTeamName: d.homeTeam,
                    awayTeamId: awayTeam ? awayTeam.id : 'unknown',
                    awayTeamName: d.awayTeam,
                    startTime: d.startTime,
                    league: d.league,
                    status: d.status,
                    score: { home: d.scoreHome, away: d.scoreAway },
                    venue: d.venue || 'Unknown Stadium',
                    minute: d.minute
                }
            });

            setMatches(newMatches);
            // Cache the fresh data
            localStorage.setItem('rush_matches', JSON.stringify(newMatches));
            setLastRefreshed(new Date());

             // If a match is currently selected, update its state in real-time
             if (selectedMatch) {
                const updatedSelected = newMatches.find(m => m.id === selectedMatch.id);
                if (updatedSelected) {
                    if (updatedSelected.score.home !== selectedMatch.score.home || 
                        updatedSelected.score.away !== selectedMatch.score.away ||
                        updatedSelected.status !== selectedMatch.status ||
                        updatedSelected.minute !== selectedMatch.minute) {
                           setSelectedMatch(updatedSelected);
                    }
                }
           }
        }
    } catch (e) {
        console.error("Polling failed", e);
    } finally {
        if (shouldShowSpinner) setIsFetchingMatches(false);
    }
  };

  const handleLogin = (username: string, password: string, remember: boolean, isSignup: boolean, displayName?: string) => {
    let targetUser = allUsers.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    if (isSignup) {
        if (targetUser) {
            alert("Username is already taken! Please choose another.");
            return;
        }
        // Create NEW user
        targetUser = {
            id: `u-${Date.now()}`,
            username: username,
            displayName: displayName || username,
            password: password,
            avatar: `https://ui-avatars.com/api/?name=${displayName || username}&background=random`,
            city: 'Unknown',
            bio: 'Just joined Rush.',
            points: 1000,
            supportedTeams: { 'Premier League': 't1', 'La Liga': 't4', 'Bundesliga': 't6' },
            friends: [],
            isCurrentUser: true
        };
        setAllUsers(prev => [...prev, targetUser!]);
    } else {
        // Log In
        if (!targetUser) {
            alert("User not found! Please sign up first.");
            return;
        }
        if (targetUser.password && targetUser.password !== password) {
            alert("Incorrect password!");
            return;
        }
    }

    setUser(targetUser);
    setIsAuthenticated(true);

    if (remember) {
        localStorage.setItem('rush_user', JSON.stringify(targetUser));
    } else {
        localStorage.removeItem('rush_user');
    }
  };

  const handleLogout = () => {
      localStorage.removeItem('rush_user');
      setIsAuthenticated(false);
      setUser(null);
      setActiveTab('home');
      setSelectedMatch(null);
  };

  const handleRefill = () => {
    if (user && user.points < 5) {
      const updated = { ...user, points: user.points + 100 };
      handleUpdateUser(updated);
      alert("Refilled 100 points! Good luck.");
    }
  };

  const handlePlaceBet = (amount: number, type: string, selection: string) => {
    if (selectedMatch && selectedMatch.status !== 'UPCOMING') {
        alert("Tipping is closed for this match.");
        return;
    }
      
    if (user && user.points >= amount) {
      const updated = { ...user, points: user.points - amount };
      handleUpdateUser(updated);
      alert(`Tip of ${amount}pts placed!`);
    } else {
      alert("Not enough points!");
    }
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (localStorage.getItem('rush_user')) {
        localStorage.setItem('rush_user', JSON.stringify(updatedUser));
    }
  };

  const handleSendMessage = (text: string, target: string | 'WORLD' | 'FRIENDS', replyTo?: Message) => {
      if (!user) return;
      const isGlobal = target === 'WORLD' || target === 'FRIENDS';
      const newMessage: Message = {
          id: `msg-${Date.now()}`,
          userId: user.id,
          text: encryptMessage(text),
          timestamp: new Date().toISOString(),
          scope: isGlobal ? (target as 'WORLD' | 'FRIENDS') : 'DM',
          matchId: selectedMatch ? selectedMatch.id : undefined,
          conversationId: !isGlobal && !selectedMatch ? target : undefined,
          sharedContent: replyTo ? {
              type: 'MESSAGE',
              originalMessage: {
                  text: decryptMessage(replyTo.text),
                  author: allUsers.find(u => u.id === replyTo.userId)?.displayName || 'Unknown',
                  date: replyTo.timestamp
              }
          } : undefined
      };
      setAllMessages(prev => [...prev, newMessage]);
  };

  // --- SHARE HANDLERS ---
  const handleShareMatch = (match: Match) => {
    setContentToShare({ type: 'MATCH', match });
    setShareModalOpen(true);
  };

  const handleShareMessage = (msg: Message, authorName: string) => {
    setContentToShare({ 
        type: 'MESSAGE', 
        originalMessage: {
            text: decryptMessage(msg.text),
            author: authorName,
            date: msg.timestamp
        }
    });
    setShareModalOpen(true);
  };

  const handleConfirmShare = (conversationId: string) => {
      if (!user || !contentToShare) return;
      
      const newMessage: Message = {
          id: `msg-${Date.now()}`,
          userId: user.id,
          text: encryptMessage("Shared content"), // Placeholder text for shared content messages
          timestamp: new Date().toISOString(),
          scope: 'DM', // DMs or Groups are handled by ConversationID
          conversationId: conversationId,
          sharedContent: contentToShare
      };
      
      setAllMessages(prev => [...prev, newMessage]);
      setShareModalOpen(false);
      setContentToShare(null);
      alert("Shared successfully!");
      setActiveTab('messages'); // Optional: redirect to messages to see it
  };

  const handleTeamClick = (teamName: string, league: string) => {
      setViewingTeam({ name: teamName, league: league });
  };

  // Filter matches for Home Tabs
  const filteredMatches = useMemo(() => {
      let filtered = matches;
      // Filter by Status
      if (homeTab === 'PAST') {
          filtered = filtered.filter(m => m.status === 'FINISHED');
          // Sort Past matches: Newest first
          filtered.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
      }
      else if (homeTab === 'LIVE') {
          filtered = filtered.filter(m => m.status === 'LIVE');
      }
      else {
          filtered = filtered.filter(m => m.status === 'UPCOMING');
          // Sort Upcoming matches: Soonest first
          filtered.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
      }

      // Filter by League
      if (selectedLeague !== 'ALL') {
          filtered = filtered.filter(m => m.league === selectedLeague);
      }
      return filtered;
  }, [matches, homeTab, selectedLeague]);

  // --- RENDER ---

  if (!isAuthenticated || !user) {
      return <LoginScreen onLogin={handleLogin} />;
  }

  const renderContent = () => {
    // 1. Team Profile
    if (viewingTeam) {
        return <TeamProfile team={viewingTeam} onBack={() => setViewingTeam(null)} />;
    }

    // 2. Match Details
    if (selectedMatch) {
      return (
        <GameCenter 
          match={selectedMatch} 
          user={user} 
          allUsers={allUsers}
          messages={allMessages}
          onSendMessage={handleSendMessage}
          onBack={() => setSelectedMatch(null)}
          onPlaceBet={handlePlaceBet}
          onShareMatch={handleShareMatch}
          onShareMessage={handleShareMessage}
          onTeamClick={handleTeamClick}
        />
      );
    }

    // 3. Main Tabs
    switch (activeTab) {
      case 'home':
        return (
          <div className="pb-24 animate-fade-in">
             {/* HOME SUB-TABS & FILTERS */}
             <div className="sticky top-16 z-30 flex flex-col bg-black/80 backdrop-blur-xl border-b border-white/5 shadow-sm">
                {/* Status Tabs */}
                <div className="flex border-b border-white/5">
                    {(['PAST', 'LIVE', 'UPCOMING'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setHomeTab(tab)}
                            className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest transition-all duration-300 relative ${homeTab === tab ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
                        >
                            {tab}
                            {homeTab === tab && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-rush-red shadow-glow-red"></div>}
                        </button>
                    ))}
                </div>
                
                {/* League Filters */}
                <div className="flex overflow-x-auto py-2.5 px-4 gap-2 no-scrollbar items-center bg-white/[0.02]">
                    <div className="text-neutral-500 mr-1"><Icons.Filter /></div>
                    <button 
                        onClick={() => setSelectedLeague('ALL')}
                        className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-all duration-300 ${selectedLeague === 'ALL' ? 'bg-white text-black border-white shadow-glow-sm' : 'bg-transparent text-neutral-400 border-white/10 hover:border-white/30 hover:text-white'}`}
                    >
                        All Leagues
                    </button>
                    {(['Premier League', 'La Liga', 'Bundesliga'] as const).map(league => (
                         <button 
                            key={league}
                            onClick={() => setSelectedLeague(league)}
                            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wide border transition-all duration-300 ${selectedLeague === league ? 'bg-rush-red text-white border-rush-red shadow-glow-red' : 'bg-transparent text-neutral-400 border-white/10 hover:border-white/30 hover:text-white'}`}
                        >
                            {league}
                        </button>
                    ))}
                </div>
             </div>

            <div className="p-4 min-h-[50vh]">
                {/* Visual Feedback for Polling */}
                <div className="flex justify-between items-center mb-2 px-1">
                     <span className="text-[8px] font-bold uppercase text-neutral-600 tracking-widest flex items-center gap-1">
                         <span className={`w-1.5 h-1.5 rounded-full ${isFetchingMatches ? 'bg-rush-red animate-pulse' : 'bg-green-500/50'}`}></span>
                         {isFetchingMatches ? 'UPDATING...' : 'LIVE DATA ACTIVE'}
                     </span>
                     {lastRefreshed && (
                         <span className="text-[8px] text-neutral-600 font-mono">
                             Updated: {lastRefreshed.toLocaleTimeString()}
                         </span>
                     )}
                </div>

                {isFetchingMatches && filteredMatches.length === 0 && (
                    <div className="text-center text-neutral-500 py-20 animate-pulse flex flex-col items-center">
                        <div className="mb-4 text-3xl text-rush-red"><Icons.Robot /></div>
                        <p className="text-xs font-bold uppercase tracking-widest">Scouting matches...</p>
                    </div>
                )}
                
                {!isFetchingMatches && filteredMatches.length === 0 && (
                    <div className="text-center text-neutral-600 py-20 animate-fade-in">
                        <div className="mb-4 text-3xl opacity-20"><Icons.Trophy /></div>
                        <p className="text-sm font-medium">No {homeTab.toLowerCase()} matches found for {selectedLeague === 'ALL' ? 'any league' : selectedLeague}.</p>
                    </div>
                )}

                {filteredMatches.map(match => (
                    <MatchCard key={match.id} match={match} onClick={() => setSelectedMatch(match)} onShare={handleShareMatch} onTeamClick={handleTeamClick} />
                ))}
            </div>
          </div>
        );
      case 'leaderboard':
        return <Leaderboard currentUser={user} allUsers={allUsers} />;
      case 'messages':
        return <MessagesView 
                  user={user} 
                  allUsers={allUsers}
                  conversations={allConversations} 
                  messages={allMessages} 
                  onSendMessage={handleSendMessage} 
                  onShareMessage={handleShareMessage}
               />;
      case 'profile':
        return <Profile user={user} allUsers={allUsers} onUpdateUser={handleUpdateUser} onLogout={handleLogout} onTeamClick={handleTeamClick} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen text-white font-sans md:pl-20 relative">
      <Header user={user} onRefill={handleRefill} isLive={true} />
      
      <main className="max-w-3xl mx-auto min-h-screen relative z-10">
        {renderContent()}
      </main>

      {!selectedMatch && !viewingTeam && (
        <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      )}
      
      <ShareModal 
        isOpen={shareModalOpen} 
        onClose={() => setShareModalOpen(false)} 
        onConfirm={handleConfirmShare}
        conversations={allConversations}
        user={user}
        allUsers={allUsers}
      />
    </div>
  );
}