import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Check, X, BarChart2, Calendar, Target, 
  ChevronLeft, ChevronRight, Activity, Flame, 
  RotateCcw, Trash2, Trash, ClipboardList, Archive,
  Circle, CheckCircle2, RefreshCw, Lightbulb, ChevronDown, ChevronUp, Quote,
  LayoutGrid, Clock, Briefcase, Coffee, Sun, Sunrise,
  Moon, Settings, Edit2, Download, Shield, Swords, Brain, Star,
  TrendingUp, TrendingDown, Zap
} from 'lucide-react';
import { 
  AreaChart, Area, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ComposedChart
} from 'recharts';

// Safeguard for Capacitor AdMob Plugin
let AdMob;
try {
  AdMob = require('@capacitor-community/admob').AdMob;
} catch (e) {
  AdMob = {
    initialize: async () => console.log("AdMob Initialized (Mock)"),
    showBanner: async () => console.log("AdMob Banner Requested (Mock)")
  };
}

const QUOTES = [
  "We are what we repeatedly do. Excellence, then, is not an act, but a habit. - Aristotle",
  "The secret of getting ahead is getting started. - Mark Twain",
  "Motivation is what gets you started. Habit is what keeps you going. - Jim Ryun",
  "Successful people are simply those with successful habits. - Brian Tracy",
  "You do not rise to the level of your goals. You fall to the level of your systems. - James Clear",
  "Discipline is choosing between what you want now and what you want most. - Abraham Lincoln",
  "Small disciplines repeated with consistency every day lead to great achievements. - John C. Maxwell"
];

const PRINCIPLES = [
  { id: 'pareto', title: 'Pareto Principle (80/20 Rule)', desc: '80% of your results come from 20% of your efforts. Focus on the vital few tasks that yield the most impact.' },
  { id: 'parkinson', title: "Parkinson's Law", desc: 'Work expands to fill the time available for its completion. Set strict, shorter deadlines to work faster.' },
  { id: 'eat-frog', title: 'Eat the Frog', desc: 'Tackle your most difficult and important task first thing in the morning when your willpower is highest.' },
  { id: 'pomodoro', title: 'Pomodoro Technique', desc: 'Work in focused intervals, followed by a short break to maintain high cognitive function.' },
  { id: 'time-block', title: 'Time Blocking', desc: 'Assign specific time slots in your calendar for distinct tasks or categories of work.' },
  { id: 'zeigarnik', title: 'Zeigarnik Effect', desc: 'Unfinished tasks stay in your mind. Write them down to clear mental space and reduce stress.' },
  { id: 'two-min', title: 'The 2-Minute Rule', desc: "If a task takes less than 2 minutes, do it immediately instead of scheduling it." }
];

const HABIT_CATEGORIES = {
  health: { label: 'Health', Icon: Activity, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-500/10' },
  work: { label: 'Work', Icon: Briefcase, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' },
  learn: { label: 'Learn', Icon: Brain, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' },
  mind: { label: 'Mindfulness', Icon: Lightbulb, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
  general: { label: 'General', Icon: Target, color: 'text-slate-500', bg: 'bg-slate-50 dark:bg-slate-500/10' }
};

// --- 100-Day Challenge Configuration ---
const CHALLENGE_PHASES = [
  { maxDay: 20, name: "The Awakening", desc: "Building the foundation and combating digital impulses." },
  { maxDay: 40, name: "The Grind", desc: "Pushing through resistance and establishing the baseline." },
  { maxDay: 60, name: "The Momentum", desc: "Habits become automatic. Effort transforms into identity." },
  { maxDay: 80, name: "The Optimization", desc: "Refining routines and pushing physical/cognitive limits." },
  { maxDay: 100, name: "The Transformation", desc: "Mastery. The final push to a new self." }
];

const CHALLENGE_TASKS = [
  { id: 'c_reset', title: 'Digital Reset', desc: 'No screens for the first hour awake.', time: 'morning', xp: 15, type: 'core', icon: Sun },
  { id: 'c_workout', title: 'Physical Vitality', desc: 'Push/Pull training split & Morning Protein.', time: 'morning', xp: 15, type: 'core', icon: Activity },
  { id: 'c_vocab1', title: 'Vocab Acquisition', desc: 'Learn 5 advanced English words.', time: 'morning', xp: 10, type: 'side', icon: Brain },

  { id: 'c_deep', title: 'Deep Work Blocks', desc: 'Two 90-min focus intervals in the afternoon.', time: 'afternoon', xp: 15, type: 'core', icon: Target },
  { id: 'c_protein1', title: 'Protein Milestone', desc: 'Hit 70% of daily protein goal.', time: 'afternoon', xp: 15, type: 'core', icon: Coffee },

  { id: 'c_vocab2', title: 'Vocab Recall', desc: 'Active recall test of morning words.', time: 'night', xp: 10, type: 'side', icon: RefreshCw },
  { id: 'c_sunset', title: 'Digital Sunset', desc: 'No screens 30 mins before sleep.', time: 'night', xp: 15, type: 'core', icon: Moon },
];

export default function App() {
  // --- States ---
  const [darkMode, setDarkMode] = useState(() => JSON.parse(localStorage.getItem('darkMode') || 'false'));
  const [habits, setHabits] = useState(() => JSON.parse(localStorage.getItem('habits') || '[]'));
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('habit_history') || '{}'));
  const [trash, setTrash] = useState(() => JSON.parse(localStorage.getItem('habits_trash') || '[]'));
  const [todos, setTodos] = useState(() => JSON.parse(localStorage.getItem('todos') || '[]'));
  const [todoBin, setTodoBin] = useState(() => JSON.parse(localStorage.getItem('todo_bin') || '[]'));
  const [xp, setXp] = useState(() => parseInt(localStorage.getItem('zenith_xp') || '0'));
  
  // Challenge States
  const [challengeStartDate, setChallengeStartDate] = useState(() => localStorage.getItem('challengeStartDate') || null);
  const [challengeHistory, setChallengeHistory] = useState(() => JSON.parse(localStorage.getItem('challengeHistory') || '{}'));

  const [activeTab, setActiveTab] = useState('daily');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(Math.floor(Math.random() * QUOTES.length));
  const [chartRange, setChartRange] = useState('7d');
  const [expandedPrinciple, setExpandedPrinciple] = useState(null);
  const [expandedHabitId, setExpandedHabitId] = useState(null);

  // Form States
  const [newHabit, setNewHabit] = useState({ id: null, name: '', desc: '', category: 'general' });
  const [newTodo, setNewTodo] = useState({ id: null, text: '', quadrant: 'schedule' });

  // --- Initialization & Persistence ---
  useEffect(() => {
    const initializeAds = async () => {
      try {
        await AdMob.initialize({ requestTrackingAuthorization: true });
        await AdMob.showBanner({
          adId: 'ca-app-pub-5754435490623131/2177797735',
          adSize: 'BANNER',
          position: 'BOTTOM_CENTER',
          margin: 0,
        });
      } catch (err) { console.error("AdMob Error:", err); }
    };
    initializeAds();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
    localStorage.setItem('habit_history', JSON.stringify(history));
    localStorage.setItem('habits_trash', JSON.stringify(trash));
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('todo_bin', JSON.stringify(todoBin));
    localStorage.setItem('zenith_xp', xp.toString());
    if (challengeStartDate) localStorage.setItem('challengeStartDate', challengeStartDate);
    else localStorage.removeItem('challengeStartDate');
    localStorage.setItem('challengeHistory', JSON.stringify(challengeHistory));
  }, [habits, history, trash, todos, todoBin, xp, challengeStartDate, challengeHistory]);

  // --- Helpers ---
  const dateKey = currentDate.toISOString().split('T')[0];
  const getTimeContext = () => {
    const hr = new Date().getHours();
    if (hr < 12) return { label: "Good Morning", Icon: Sunrise };
    if (hr < 17) return { label: "Good Afternoon", Icon: Sun };
    return { label: "Good Evening", Icon: Briefcase };
  };
  const { label: greeting, Icon: GIcon } = getTimeContext();

  const playPopSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      oscillator.start(audioCtx.currentTime);
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      // Silent fail for browsers blocking audio context
    }
  };

  const toggleHabit = (id) => {
    const newHistory = { ...history };
    if (!newHistory[dateKey]) newHistory[dateKey] = {};
    
    const isCompleting = !newHistory[dateKey][id];
    newHistory[dateKey][id] = isCompleting;
    setHistory(newHistory);

    if (isCompleting) {
      setXp(x => x + 10);
      playPopSound();
    } else {
      setXp(x => Math.max(0, x - 10));
    }
  };

  const saveHabit = () => {
    if (!newHabit.name.trim()) return;
    if (newHabit.id) {
      setHabits(habits.map(h => h.id === newHabit.id ? { ...h, name: newHabit.name, desc: newHabit.desc, category: newHabit.category || 'general' } : h));
    } else {
      const habit = { ...newHabit, category: newHabit.category || 'general', id: Date.now(), createdAt: new Date().toISOString() };
      setHabits([...habits, habit]);
    }
    setNewHabit({ id: null, name: '', desc: '', category: 'general' });
    setIsModalOpen(false);
  };

  const openEditHabit = (habit) => {
    setNewHabit({ id: habit.id, name: habit.name, desc: habit.desc, category: habit.category || 'general' });
    setIsModalOpen(true);
  };

  const deleteHabit = (id) => {
    const toTrash = habits.find(h => h.id === id);
    if (!toTrash) return;
    setTrash([toTrash, ...trash].slice(0, 5));
    setHabits(habits.filter(h => h.id !== id));
  };

  const restoreHabit = (id) => {
    const item = trash.find(h => h.id === id);
    if (!item) return;
    setHabits([...habits, item]);
    setTrash(trash.filter(h => h.id !== id));
  };

  const saveTodo = () => {
    if (!newTodo.text.trim()) return;
    if (newTodo.id) {
      setTodos(todos.map(t => t.id === newTodo.id ? { ...t, text: newTodo.text, quadrant: newTodo.quadrant } : t));
    } else {
      setTodos([{ ...newTodo, id: Date.now() }, ...todos]);
    }
    setNewTodo({ id: null, text: '', quadrant: 'schedule' });
  };

  const openEditTodo = (todo) => {
    setNewTodo({ id: todo.id, text: todo.text, quadrant: todo.quadrant });
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  const completeTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    setTodoBin([{ ...todo, completedAt: new Date().toLocaleString() }, ...todoBin].slice(0, 20));
    setTodos(todos.filter(t => t.id !== id));
    setXp(x => x + 5);
    playPopSound();
  };

  const getStreak = (habitId) => {
    let streak = 0;
    let d = new Date();
    while (true) {
      const k = d.toISOString().split('T')[0];
      if (history[k]?.[habitId]) streak++;
      else break;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  };

  // --- 100-Day Challenge Logic ---
  const getChallengeDay = () => {
    if (!challengeStartDate) return 0;
    const start = new Date(challengeStartDate);
    start.setHours(0, 0, 0, 0);
    const current = new Date(currentDate);
    current.setHours(0, 0, 0, 0);
    return Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  const cDay = getChallengeDay();
  const currentPhase = CHALLENGE_PHASES.find(p => cDay <= p.maxDay) || CHALLENGE_PHASES[CHALLENGE_PHASES.length - 1];

  const toggleChallengeTask = (taskId, xpReward) => {
    const newHist = { ...challengeHistory };
    if (!newHist[dateKey]) newHist[dateKey] = {};
    const isCompleting = !newHist[dateKey][taskId];
    newHist[dateKey][taskId] = isCompleting;
    setChallengeHistory(newHist);

    if (isCompleting) {
      setXp(x => x + xpReward);
      playPopSound();
    } else {
      setXp(x => Math.max(0, x - xpReward));
    }
  };

  const resetChallenge = () => {
    if (window.confirm("Are you sure you want to abandon your 100-Day Challenge progress? This cannot be undone.")) {
      setChallengeStartDate(null);
      setChallengeHistory({});
    }
  };

  const exportCSV = async () => {
    let csv = "Type,Name,Quadrant/Description,Status/Streak,Date\n";
    habits.forEach(h => csv += `Habit,"${h.name}","${h.desc || ''}",Streak: ${getStreak(h.id)},${new Date(h.createdAt).toLocaleDateString()}\n`);
    todos.forEach(t => csv += `Task (Active),"${t.text}","${t.quadrant}",Pending,\n`);
    todoBin.forEach(t => csv += `Task (Completed),"${t.text}","${t.quadrant}",Done,"${t.completedAt}"\n`);

    const fileName = `zenith_export_${new Date().toISOString().split('T')[0]}.csv`;

    try {
      const file = new File([csv], fileName, { type: 'text/csv' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Zenith Export', text: 'My Habit Tracker Data' });
        return; 
      }
    } catch (err) {
      console.log('Share API failed or rejected, falling back to blob download.', err);
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a); 
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getHabitChartData = (habitId) => {
    const data = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      data.push({
        name: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        done: history[k]?.[habitId] ? 100 : 0
      });
    }
    return data;
  };

  // --- Advanced Data Science Analytics ---
  const chartData = useMemo(() => {
    const data = [];
    const days = chartRange === '7d' ? 7 : chartRange === '4w' ? 28 : 180;
    
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      const completed = Object.values(history[k] || {}).filter(v => v === true).length;
      const total = habits.length || 1;
      const dailyPct = Math.round((completed / total) * 100);

      // Calculate 7-Day Moving Average
      let maSum = 0;
      let validDays = 0;
      for (let j = 0; j < 7; j++) {
        const dMa = new Date(d);
        dMa.setDate(dMa.getDate() - j);
        const kMa = dMa.toISOString().split('T')[0];
        if (history[kMa]) {
           const cMa = Object.values(history[kMa] || {}).filter(v => v === true).length;
           maSum += Math.round((cMa / total) * 100);
           validDays++;
        }
      }
      const ma7 = validDays > 0 ? Math.round(maSum / validDays) : dailyPct;

      data.push({
        name: chartRange === '180d' ? d.toLocaleDateString(undefined, { month: 'short' }) : k.slice(5),
        pct: dailyPct,
        ma7: ma7
      });
    }
    return data;
  }, [history, habits, chartRange]);

  // Vitality Oscillator (Momentum)
  const vitalityScore = useMemo(() => {
    if (chartData.length === 0) return 0;
    const recent = chartData.slice(-3).reduce((acc, curr) => acc + curr.pct, 0) / 3;
    const historyMA = chartData.slice(-14).reduce((acc, curr) => acc + curr.pct, 0) / Math.min(chartData.length, 14);
    
    // Center at 50, scale by the difference between short-term trend and long-term trend
    let vitality = 50 + ((recent - historyMA) * 1.5); 
    return Math.min(Math.max(Math.round(vitality), 0), 100);
  }, [chartData]);

  // Weekly Yield Report Data
  const weeklyYield = useMemo(() => {
    if (habits.length === 0) return null;
    
    let bestHabit = habits[0];
    let worstHabit = habits[0];
    let bestScore = -1;
    let worstScore = 101;

    habits.forEach(h => {
      let completedLast7 = 0;
      for(let i=0; i<7; i++){
        const d = new Date();
        d.setDate(d.getDate() - i);
        if (history[d.toISOString().split('T')[0]]?.[h.id]) completedLast7++;
      }
      const score = Math.round((completedLast7 / 7) * 100);
      if (score > bestScore) { bestScore = score; bestHabit = h; }
      if (score < worstScore) { worstScore = score; worstHabit = h; }
    });

    return { alpha: { name: bestHabit.name, score: bestScore }, bear: { name: worstHabit.name, score: worstScore } };
  }, [habits, history]);

  const currentLevel = Math.floor(xp / 100) + 1;
  const currentLevelXp = xp % 100;

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pb-36 transition-colors duration-300">
        <header className="bg-indigo-600 dark:bg-indigo-900 pt-6 pb-8 px-4 text-white shadow-lg relative transition-colors duration-300">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <GIcon size={18} className="text-indigo-200" />
                  <h1 className="text-xl font-bold tracking-tight">{greeting}</h1>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="bg-indigo-800/50 rounded-lg px-2 py-0.5 flex items-center gap-1 border border-indigo-500/30">
                    <Star size={10} className="text-amber-400 fill-amber-400" />
                    <span className="text-[10px] font-bold text-indigo-100">Lvl {currentLevel}</span>
                  </div>
                  <div className="w-24 h-1.5 bg-indigo-900/50 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-400 rounded-full transition-all duration-500" style={{ width: `${currentLevelXp}%` }} />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setIsSettingsOpen(true)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                  <Settings size={18} />
                </button>
                <a 
                  href="https://ko-fi.com/syncrohabit" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="p-2 bg-rose-500/80 rounded-full hover:bg-rose-500 transition flex items-center justify-center shadow-sm"
                  title="Support the Developer"
                >
                  <Coffee size={18} />
                </a>
                <button onClick={() => setIsTrashOpen(true)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                  <Trash2 size={18} />
                </button>
                <button onClick={() => { setNewHabit({ id: null, name: '', desc: '', category: 'general' }); setIsModalOpen(true); }} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20 relative group">
              <Quote className="absolute top-2 left-2 opacity-20" size={12} />
              <p className="text-xs italic leading-relaxed px-4 text-indigo-50">
                {QUOTES[quoteIdx]}
              </p>
              <button 
                onClick={() => setQuoteIdx((prev) => (prev + 1) % QUOTES.length)}
                className="absolute bottom-2 right-2 p-1 hover:bg-white/10 rounded-md transition"
              >
                <RefreshCw size={12} />
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-md mx-auto -mt-4 px-4 space-y-6 relative z-10">
          
          {/* Daily Habits Tab */}
          {activeTab === 'daily' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 flex justify-between items-center border border-slate-100 dark:border-slate-800 transition-colors">
                <button onClick={() => {
                  const d = new Date(currentDate);
                  d.setDate(d.getDate() - 1);
                  setCurrentDate(d);
                }} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full"><ChevronLeft /></button>
                <div className="text-center">
                  <p className="font-bold text-slate-800 dark:text-slate-100">
                    {currentDate.toDateString() === new Date().toDateString() ? 'Today' : currentDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <button onClick={() => {
                  const d = new Date(currentDate);
                  d.setDate(d.getDate() + 1);
                  setCurrentDate(d);
                }} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full"><ChevronRight /></button>
              </div>

              {habits.length === 0 ? (
                <div className="text-center py-12 text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                  <Target className="mx-auto mb-2 opacity-20" size={48} />
                  <p>No habits yet. Tap + to start!</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {habits.map(habit => {
                    const cat = HABIT_CATEGORIES[habit.category || 'general'];
                    const CatIcon = cat.Icon;
                    return (
                      <div key={habit.id} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 transition-all hover:shadow-md overflow-hidden">
                        <div className="p-2.5 flex items-center gap-3">
                          <button 
                            onClick={() => toggleHabit(habit.id)}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                              history[dateKey]?.[habit.id] 
                              ? 'bg-emerald-500 text-white scale-95 shadow-inner' 
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {history[dateKey]?.[habit.id] ? <Check size={18} strokeWidth={3} /> : <div className="w-1.5 h-1.5 bg-slate-300 dark:bg-slate-600 rounded-full" />}
                          </button>
                          
                          <div className={`p-1.5 rounded-lg shrink-0 ${cat.bg} ${cat.color}`}>
                            <CatIcon size={14} />
                          </div>

                          <div 
                            className="flex-1 min-w-0 cursor-pointer select-none"
                            onClick={() => setExpandedHabitId(expandedHabitId === habit.id ? null : habit.id)}
                          >
                            <h3 className={`font-bold text-sm transition-all truncate ${history[dateKey]?.[habit.id] ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                              {habit.name}
                            </h3>
                            {habit.desc && <p className="text-[10px] text-slate-400 truncate uppercase tracking-tight leading-tight">{habit.desc}</p>}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <div className="flex items-center text-orange-500 gap-1 bg-orange-50 dark:bg-orange-500/10 px-1.5 py-0.5 rounded-lg mr-1">
                              <Flame size={12} fill="currentColor" />
                              <span className="text-[10px] font-bold">{getStreak(habit.id)}</span>
                            </div>
                            <button onClick={() => openEditHabit(habit)} className="p-1.5 text-slate-300 hover:text-indigo-500 transition-colors">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => deleteHabit(habit.id)} className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors">
                              <Trash size={14} />
                            </button>
                          </div>
                        </div>

                        {/* Expanded Analytics Section */}
                        {expandedHabitId === habit.id && (
                          <div className="px-3 pb-3 pt-2 border-t border-slate-50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-800/20">
                             <div className="flex justify-between items-center mb-2">
                               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">14-Day Performance</p>
                             </div>
                             <div className="h-16 w-full">
                               <ResponsiveContainer width="100%" height="100%">
                                 <AreaChart data={getHabitChartData(habit.id)}>
                                   <defs>
                                     <linearGradient id={"grad-" + habit.id} x1="0" y1="0" x2="0" y2="1">
                                       <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                                       <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                     </linearGradient>
                                   </defs>
                                   <Tooltip 
                                     contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', fontSize: '10px', backgroundColor: darkMode ? '#1e293b' : '#fff', color: darkMode ? '#f8fafc' : '#000', padding: '4px 8px' }}
                                     formatter={(value) => [`${value}%`, 'Status']}
                                     labelStyle={{ display: 'none' }}
                                   />
                                   <Area type="step" dataKey="done" stroke="#10b981" strokeWidth={2} fill={"url(#grad-" + habit.id + ")"} />
                                 </AreaChart>
                               </ResponsiveContainer>
                             </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Matrix Tasks Tab */}
          {activeTab === 'tasks' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex gap-2 mb-3">
                  <input 
                    type="text" 
                    value={newTodo.text}
                    onChange={(e) => setNewTodo({...newTodo, text: e.target.value})}
                    placeholder={newTodo.id ? "Edit task..." : "Task title..."}
                    className="flex-1 bg-slate-50 dark:bg-slate-800 dark:text-white border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 min-w-0 outline-none"
                  />
                  <button onClick={saveTodo} className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg shrink-0">
                    {newTodo.id ? <Check size={20} /> : <Plus size={20} />}
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { k: 'do', l: 'Do First', c: 'border-rose-200 text-rose-600 bg-rose-50 dark:bg-rose-500/10 dark:border-rose-500/30' },
                    { k: 'schedule', l: 'Schedule', c: 'border-indigo-200 text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 dark:border-indigo-500/30' },
                    { k: 'delegate', l: 'Delegate', c: 'border-amber-200 text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:border-amber-500/30' },
                    { k: 'eliminate', l: 'Eliminate', c: 'border-slate-200 text-slate-600 bg-slate-50 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600' },
                  ].map(q => (
                    <button 
                      key={q.k}
                      onClick={() => setNewTodo({...newTodo, quadrant: q.k})}
                      className={`text-[9px] uppercase tracking-wider font-bold p-2 rounded-lg border-2 transition-all ${
                        newTodo.quadrant === q.k ? q.c : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'
                      }`}
                    >
                      {q.l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  { k: 'do', l: 'Do First', desc: 'Urgent & Important', icon: Target, bg: 'bg-rose-500' },
                  { k: 'schedule', l: 'Schedule', desc: 'Important, Not Urgent', icon: Calendar, bg: 'bg-indigo-500' },
                  { k: 'delegate', l: 'Delegate', desc: 'Urgent, Not Important', icon: Activity, bg: 'bg-amber-500' },
                  { k: 'eliminate', l: 'Eliminate', desc: 'Not Urgent, Not Important', icon: Trash2, bg: 'bg-slate-500' },
                ].map(q => (
                  <div key={q.k} className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-sm">
                    <div className={`${q.bg} text-white px-4 py-2 flex items-center justify-between`}>
                      <div className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                        <q.icon size={12} /> {q.l}
                      </div>
                      <span className="text-[8px] opacity-90 tracking-widest uppercase">{q.desc}</span>
                    </div>
                    <div className="p-2 space-y-1">
                      {todos.filter(t => t.quadrant === q.k).length === 0 ? (
                        <p className="text-[10px] text-slate-300 dark:text-slate-600 italic p-2 text-center">No tasks</p>
                      ) : (
                        todos.filter(t => t.quadrant === q.k).map(todo => (
                          <div key={todo.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg group">
                            <button onClick={() => completeTodo(todo.id)} className="text-slate-300 dark:text-slate-600 hover:text-emerald-500 transition-colors shrink-0">
                              <Circle size={18} />
                            </button>
                            <span className="text-xs text-slate-600 dark:text-slate-300 flex-1 break-words">{todo.text}</span>
                            <button onClick={() => openEditTodo(todo)} className="text-slate-300 hover:text-indigo-500 shrink-0">
                              <Edit2 size={14} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {todoBin.length > 0 && (
                <div className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl p-4">
                  <h4 className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-widest flex items-center gap-2">
                    <Archive size={14} /> Completed History
                  </h4>
                  <div className="space-y-2">
                    {todoBin.map(t => (
                      <div key={t.id} className="bg-white/50 dark:bg-slate-800 p-2 rounded-lg flex items-center gap-3 border border-white/40 dark:border-slate-700">
                        <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 line-through truncate">{t.text}</p>
                          <p className="text-[8px] text-slate-400 uppercase">{t.completedAt}</p>
                        </div>
                        <button onClick={() => setTodoBin(todoBin.filter(binItem => binItem.id !== t.id))} className="p-1 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 100-Day Challenge Tab */}
          {activeTab === 'challenge' && (
            <div className="space-y-6">
              {!challengeStartDate ? (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800 text-center space-y-6">
                  <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center mx-auto">
                    <Swords size={40} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-2">The 100-Day Protocol</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      A structured, gamified journey to peak physical vitality, unwavering focus, and advanced cognitive recall. 
                      Designed for a balanced daily routine.
                    </p>
                  </div>
                  
                  <div className="text-left space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">The 5 Phases</h4>
                    {CHALLENGE_PHASES.map((p, i) => (
                      <div key={i} className="flex gap-3">
                        <div className="w-5 font-black text-indigo-200 dark:text-indigo-800 text-right">{i+1}</div>
                        <div>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{p.name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">{p.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setChallengeStartDate(new Date().toISOString())}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:bg-indigo-700 transition"
                  >
                    Accept The Challenge
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Date Navigator specifically for Challenge History */}
                  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 flex justify-between items-center border border-slate-100 dark:border-slate-800">
                    <button onClick={() => {
                      const d = new Date(currentDate);
                      d.setDate(d.getDate() - 1);
                      setCurrentDate(d);
                    }} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full"><ChevronLeft /></button>
                    <div className="text-center">
                      <p className="font-bold text-slate-800 dark:text-slate-100">
                        {currentDate.toDateString() === new Date().toDateString() ? 'Today' : currentDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <button onClick={() => {
                      const d = new Date(currentDate);
                      d.setDate(d.getDate() + 1);
                      setCurrentDate(d);
                    }} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-full" disabled={currentDate.toDateString() === new Date().toDateString()}><ChevronRight className={currentDate.toDateString() === new Date().toDateString() ? "opacity-20" : ""} /></button>
                  </div>

                  {cDay < 1 ? (
                    <div className="text-center py-12 text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
                      <Clock className="mx-auto mb-2 opacity-20" size={48} />
                      <p className="text-sm">Challenge had not started on this date.</p>
                      <p className="text-xs mt-1">Started on {new Date(challengeStartDate).toLocaleDateString()}</p>
                    </div>
                  ) : (
                    <>
                      {/* Challenge Header */}
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-end mb-2">
                          <div>
                            <p className="text-[10px] uppercase font-bold text-indigo-500 tracking-widest">Phase {CHALLENGE_PHASES.indexOf(currentPhase) + 1}</p>
                            <h3 className="font-black text-xl text-slate-800 dark:text-slate-100">{currentPhase.name}</h3>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{cDay}</span>
                            <span className="text-xs text-slate-400 dark:text-slate-500 font-bold"> / 100</span>
                          </div>
                        </div>
                        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-4">
                          <div className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all" style={{ width: `${Math.min(100, (cDay / 100) * 100)}%` }} />
                        </div>
                      </div>

                      {/* Boss Battle Alert */}
                      {cDay > 0 && cDay % 20 === 0 && (
                        <div className="bg-gradient-to-br from-rose-500 to-purple-600 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                          <Swords size={120} className="absolute -right-4 -top-4 opacity-10 transform rotate-12" />
                          <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2">
                              <Shield size={18} className="text-rose-200" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-rose-200">Milestone Review</span>
                            </div>
                            <h3 className="text-xl font-black mb-2">Boss Battle: Level {cDay / 20}</h3>
                            <p className="text-xs text-rose-50 leading-relaxed opacity-90 mb-4">
                              To pass this milestone and unlock the next phase, complete a 150-word journal entry utilizing 10 advanced vocabulary words learned this phase. Re-calculate and increase your Push/Pull working maxes.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Quest List */}
                      <div className="space-y-6">
                        {['morning', 'afternoon', 'night'].map(timeBlock => {
                          const timeLabels = { morning: 'Morning Routine', afternoon: 'Afternoon / Deep Work', night: 'Evening Wind-Down' };
                          const blockTasks = CHALLENGE_TASKS.filter(t => t.time === timeBlock);
                          
                          return (
                            <div key={timeBlock} className="space-y-3">
                              <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-2">{timeLabels[timeBlock]}</h4>
                              
                              {blockTasks.map(task => {
                                const isDone = challengeHistory[dateKey]?.[task.id] || false;
                                return (
                                  <div key={task.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all">
                                    <button 
                                      onClick={() => toggleChallengeTask(task.id, task.xp)}
                                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                                        isDone 
                                        ? 'bg-indigo-500 text-white shadow-inner' 
                                        : 'bg-slate-50 dark:bg-slate-800 text-slate-300 border-2 border-slate-200 dark:border-slate-700'
                                      }`}
                                    >
                                      {isDone ? <Check size={20} strokeWidth={3} /> : <task.icon size={18} />}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-0.5">
                                        <h3 className={`font-bold text-sm transition-all truncate ${isDone ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                                          {task.title}
                                        </h3>
                                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${task.type === 'core' ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                          {task.type}
                                        </span>
                                      </div>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">{task.desc}</p>
                                    </div>
                                    
                                    <div className="shrink-0 text-right">
                                      <span className={`text-[10px] font-bold ${isDone ? 'text-indigo-500 dark:text-indigo-400' : 'text-slate-300 dark:text-slate-600'}`}>
                                        +{task.xp} XP
                                      </span>
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Analytics & Gamified Reporting Dashboard */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              
              <div className="bg-slate-900 dark:bg-slate-950 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden border border-slate-800">
                <TrendingUp size={120} className="absolute -right-6 -bottom-6 opacity-5 transform -rotate-12" />
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-indigo-300 tracking-widest">Vitality Index</p>
                    <div className="flex items-end gap-2 mt-1">
                      <h2 className={`text-4xl font-black ${vitalityScore > 70 ? 'text-emerald-400' : vitalityScore < 40 ? 'text-rose-400' : 'text-amber-400'}`}>
                        {vitalityScore}
                      </h2>
                      <span className="text-xs font-bold text-slate-400 mb-1">/ 100</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">
                      {vitalityScore > 70 ? 'Overbought: Massive momentum built.' : vitalityScore < 40 ? 'Oversold: Risk of rut detected.' : 'Stable baseline momentum.'}
                    </p>
                  </div>
                  <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-700">
                    <Zap size={32} className={vitalityScore > 70 ? 'text-emerald-400' : vitalityScore < 40 ? 'text-rose-400' : 'text-amber-400'} />
                  </div>
                </div>
              </div>

              {/* Technical Analysis Chart */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100">Technical Analysis</h3>
                  <select 
                    value={chartRange}
                    onChange={(e) => setChartRange(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 dark:text-slate-200 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none"
                  >
                    <option value="7d">7 Days</option>
                    <option value="4w">4 Weeks</option>
                    <option value="180d">6 Months</option>
                  </select>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPct" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#334155' : '#f1f5f9'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px', backgroundColor: darkMode ? '#1e293b' : '#fff', color: darkMode ? '#f8fafc' : '#000' }}
                        itemStyle={{ color: '#4f46e5', fontWeight: 'bold' }}
                        formatter={(value, name) => [`${value}%`, name === 'pct' ? 'Daily Yield' : '7-Day MA']}
                        labelFormatter={(label) => String(label)}
                      />
                      <Area type="monotone" dataKey="pct" stroke="none" fillOpacity={1} fill="url(#colorPct)" />
                      <Line type="monotone" dataKey="pct" stroke="#818cf8" strokeWidth={2} dot={false} opacity={0.5} />
                      <Line type="monotone" dataKey="ma7" stroke="#4f46e5" strokeWidth={3} dot={false} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex gap-4 mt-4 justify-center">
                  <div className="flex items-center gap-1"><div className="w-2 h-2 bg-indigo-400 rounded-full opacity-50"></div><span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Daily Yield</span></div>
                  <div className="flex items-center gap-1"><div className="w-2 h-2 bg-indigo-600 rounded-full"></div><span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">7-Day Moving Avg</span></div>
                </div>
              </div>

              {/* Weekly Yield Report */}
              {weeklyYield && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-2">
                    <Archive size={18} className="text-indigo-500" /> Weekly Yield Report
                  </h3>
                  
                  <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800 pb-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Alpha Asset</p>
                      <p className="text-sm font-bold text-emerald-500 flex items-center gap-1 mt-0.5"><TrendingUp size={14}/> {weeklyYield.alpha.name}</p>
                    </div>
                    <span className="text-lg font-black text-slate-800 dark:text-slate-100">{weeklyYield.alpha.score}%</span>
                  </div>

                  <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800 pb-3">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bearish Trend</p>
                      <p className="text-sm font-bold text-rose-500 flex items-center gap-1 mt-0.5"><TrendingDown size={14}/> {weeklyYield.bear.name}</p>
                    </div>
                    <span className="text-lg font-black text-slate-800 dark:text-slate-100">{weeklyYield.bear.score}%</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Net XP Yield</p>
                    </div>
                    <span className="text-lg font-black text-amber-500">+{xp} XP</span>
                  </div>
                </div>
              )}

            </div>
          )}
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-40 flex flex-col transition-colors">
          <div className="flex justify-around items-center px-4 pt-3 pb-2 w-full">
            {[
              { id: 'daily', label: 'Daily', Icon: Target },
              { id: 'tasks', label: 'Matrix', Icon: LayoutGrid },
              { id: 'challenge', label: '100 Days', Icon: Shield },
              { id: 'stats', label: 'Analytics', Icon: BarChart2 }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-1 transition-colors w-16 ${activeTab === item.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}
              >
                <item.Icon size={20} />
                <span className="text-[9px] font-bold uppercase tracking-widest whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>
          <div className="h-[50px] w-full bg-slate-100 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center shadow-inner">
            <span className="text-[10px] text-slate-400 dark:text-slate-600 font-bold uppercase tracking-widest">Ad Space</span>
          </div>
        </nav>

        {/* Modals */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">{newHabit.id ? 'Edit Habit' : 'New Habit'}</h2>
              <div className="space-y-4">
                <input 
                  type="text"
                  placeholder="Name your habit..."
                  className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newHabit.name}
                  onChange={e => setNewHabit({...newHabit, name: e.target.value})}
                />

                {/* Category Selector */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1 mb-2 block">Category</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {Object.entries(HABIT_CATEGORIES).map(([key, cat]) => (
                      <button
                        key={key}
                        onClick={() => setNewHabit({...newHabit, category: key})}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border-2 ${
                          newHabit.category === key 
                          ? `${cat.bg} ${cat.color} border-${cat.color.split('-')[1]}-200 dark:border-${cat.color.split('-')[1]}-500/30` 
                          : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400'
                        }`}
                      >
                        <cat.Icon size={14} /> {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <input 
                  type="text"
                  placeholder="Short description (Optional)"
                  className="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={newHabit.desc}
                  onChange={e => setNewHabit({...newHabit, desc: e.target.value})}
                />
                <div className="flex gap-3">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-400 dark:text-slate-500">Cancel</button>
                  <button onClick={saveHabit} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg">{newHabit.id ? 'Save' : 'Create'}</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {isTrashOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end justify-center">
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-t-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 pb-24">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Recycle Bin</h2>
                <button onClick={() => setIsTrashOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full"><X size={20} className="dark:text-slate-300"/></button>
              </div>
              <div className="space-y-3">
                {trash.length === 0 ? (
                  <p className="text-center text-slate-400 dark:text-slate-600 py-8 italic text-sm">No recently deleted items.</p>
                ) : (
                  trash.map(t => (
                    <div key={t.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                      <span className="font-bold text-slate-600 dark:text-slate-300 text-sm">{t.name}</span>
                      <button onClick={() => restoreHabit(t.id)} className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] uppercase">
                        <RotateCcw size={14} /> Restore
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {isSettingsOpen && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Settings</h2>
                <button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full"><X size={20} className="dark:text-slate-300"/></button>
              </div>
              
              <div className="space-y-6">
                {/* Dark Mode Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon size={20} className="text-indigo-400"/> : <Sun size={20} className="text-amber-500"/>}
                    <span className="font-bold text-sm dark:text-slate-200">Dark Mode</span>
                  </div>
                  <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className={`w-12 h-6 rounded-full p-1 transition-colors ${darkMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full shadow-md transform transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                  </button>
                </div>

                {/* Challenge Reset */}
                <button 
                  onClick={() => {
                    resetChallenge();
                    setIsSettingsOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 p-4 bg-rose-50 dark:bg-rose-900/20 hover:bg-rose-100 dark:hover:bg-rose-900/40 rounded-2xl font-bold text-sm text-rose-600 dark:text-rose-400 transition-colors border border-rose-100 dark:border-rose-900/50"
                >
                  <RotateCcw size={18} /> Reset 100-Day Challenge
                </button>

                {/* Export Data */}
                <button 
                  onClick={exportCSV}
                  className="w-full flex items-center justify-center gap-2 p-4 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-2xl font-bold text-sm text-slate-700 dark:text-slate-300 transition-colors"
                >
                  <Download size={18} /> Export Data as CSV
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}