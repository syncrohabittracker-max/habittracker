import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Check, X, BarChart2, Calendar, Target, 
  ChevronLeft, ChevronRight, Activity, Flame, 
  RotateCcw, Trash2, Trash, ClipboardList, Archive,
  Circle, CheckCircle2, RefreshCw, Lightbulb, ChevronDown, ChevronUp, Quote,
  LayoutGrid, Clock, Briefcase, Coffee, Sun, Sunrise,
  Moon, Settings, Edit2, Timer, Download, Play, Pause, Square
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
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

export default function App() {
  // --- States ---
  const [darkMode, setDarkMode] = useState(() => JSON.parse(localStorage.getItem('darkMode') || 'false'));
  const [habits, setHabits] = useState(() => JSON.parse(localStorage.getItem('habits') || '[]'));
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('habit_history') || '{}'));
  const [trash, setTrash] = useState(() => JSON.parse(localStorage.getItem('habits_trash') || '[]'));
  const [todos, setTodos] = useState(() => JSON.parse(localStorage.getItem('todos') || '[]'));
  const [todoBin, setTodoBin] = useState(() => JSON.parse(localStorage.getItem('todo_bin') || '[]'));
  
  const [activeTab, setActiveTab] = useState('daily');
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(Math.floor(Math.random() * QUOTES.length));
  const [chartRange, setChartRange] = useState('7d');
  const [expandedPrinciple, setExpandedPrinciple] = useState(null);

  // Form States
  const [newHabit, setNewHabit] = useState({ id: null, name: '', desc: '' });
  const [newTodo, setNewTodo] = useState({ id: null, text: '', quadrant: 'schedule' });

  // Pomodoro States (Kept as strings to allow empty input while typing)
  const [pomoWorkTime, setPomoWorkTime] = useState(() => localStorage.getItem('pomo_work') || '25');
  const [pomoBreakTime, setPomoBreakTime] = useState(() => localStorage.getItem('pomo_break') || '5');
  const [pomoMode, setPomoMode] = useState('work'); // 'work' | 'break'
  
  // Parse durations safely, defaulting to 1 minute if empty or invalid
  const activeWorkTime = parseInt(pomoWorkTime) > 0 ? parseInt(pomoWorkTime) : 1;
  const activeBreakTime = parseInt(pomoBreakTime) > 0 ? parseInt(pomoBreakTime) : 1;
  
  const [timeLeft, setTimeLeft] = useState(activeWorkTime * 60);
  const [isTimerActive, setIsTimerActive] = useState(false);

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

  // System-wide dark mode handler (Required for Capacitor WebViews)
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
    localStorage.setItem('pomo_work', pomoWorkTime);
    localStorage.setItem('pomo_break', pomoBreakTime);
  }, [habits, history, trash, todos, todoBin, pomoWorkTime, pomoBreakTime]);

  // Pomodoro Timer Logic
  useEffect(() => {
    let interval = null;
    if (isTimerActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (isTimerActive && timeLeft === 0) {
      const nextMode = pomoMode === 'work' ? 'break' : 'work';
      setPomoMode(nextMode);
      setTimeLeft((nextMode === 'work' ? activeWorkTime : activeBreakTime) * 60);
      setIsTimerActive(false); // Auto-pause when phase changes
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timeLeft, pomoMode, activeWorkTime, activeBreakTime]);

  // Reset timer if duration settings change
  useEffect(() => {
    if (!isTimerActive) {
      setTimeLeft((pomoMode === 'work' ? activeWorkTime : activeBreakTime) * 60);
    }
  }, [pomoWorkTime, pomoBreakTime, pomoMode, isTimerActive]); // Depends on the parsed active times

  // --- Helpers ---
  const dateKey = currentDate.toISOString().split('T')[0];
  const getTimeContext = () => {
    const hr = new Date().getHours();
    if (hr < 12) return { label: "Good Morning", Icon: Sunrise };
    if (hr < 17) return { label: "Good Afternoon", Icon: Sun };
    return { label: "Good Evening", Icon: Briefcase };
  };
  const { label: greeting, Icon: GIcon } = getTimeContext();

  const toggleHabit = (id) => {
    const newHistory = { ...history };
    if (!newHistory[dateKey]) newHistory[dateKey] = {};
    newHistory[dateKey][id] = !newHistory[dateKey][id];
    setHistory(newHistory);
  };

  const saveHabit = () => {
    if (!newHabit.name.trim()) return;
    if (newHabit.id) {
      // Edit existing
      setHabits(habits.map(h => h.id === newHabit.id ? { ...h, name: newHabit.name, desc: newHabit.desc } : h));
    } else {
      // Create new
      const habit = { ...newHabit, id: Date.now(), createdAt: new Date().toISOString() };
      setHabits([...habits, habit]);
    }
    setNewHabit({ id: null, name: '', desc: '' });
    setIsModalOpen(false);
  };

  const openEditHabit = (habit) => {
    setNewHabit({ id: habit.id, name: habit.name, desc: habit.desc });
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
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll up to the input field
  };

  const completeTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    setTodoBin([{ ...todo, completedAt: new Date().toLocaleString() }, ...todoBin].slice(0, 20));
    setTodos(todos.filter(t => t.id !== id));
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

  const exportCSV = async () => {
    let csv = "Type,Name,Quadrant/Description,Status/Streak,Date\n";
    habits.forEach(h => csv += `Habit,"${h.name}","${h.desc || ''}",Streak: ${getStreak(h.id)},${new Date(h.createdAt).toLocaleDateString()}\n`);
    todos.forEach(t => csv += `Task (Active),"${t.text}","${t.quadrant}",Pending,\n`);
    todoBin.forEach(t => csv += `Task (Completed),"${t.text}","${t.quadrant}",Done,"${t.completedAt}"\n`);

    const fileName = `zenith_export_${new Date().toISOString().split('T')[0]}.csv`;

    try {
      // 1. Try Web Share API (Best for Mobile Browsers & Modern Android WebViews)
      const file = new File([csv], fileName, { type: 'text/csv' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Zenith Export',
          text: 'My Habit Tracker Data'
        });
        return; // Success! Exit early.
      }
    } catch (err) {
      console.log('Share API failed or rejected, falling back to blob download.', err);
    }

    // 2. Fallback to standard web Blob download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a); // Required for some browsers
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const chartData = useMemo(() => {
    const data = [];
    const days = chartRange === '7d' ? 7 : chartRange === '4w' ? 28 : 180;
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const k = d.toISOString().split('T')[0];
      const completed = Object.values(history[k] || {}).filter(v => v).length;
      const total = habits.length || 1;
      data.push({
        name: chartRange === '180d' ? d.toLocaleDateString(undefined, { month: 'short' }) : k.slice(5),
        pct: Math.round((completed / total) * 100)
      });
    }
    return data;
  }, [history, habits, chartRange]);

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 pb-36 transition-colors duration-300">
        <header className="bg-indigo-600 dark:bg-indigo-900 pt-6 pb-8 px-4 text-white shadow-lg relative transition-colors duration-300">
          <div className="max-w-md mx-auto">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <GIcon size={20} className="text-indigo-200" />
                <h1 className="text-xl font-bold tracking-tight">{greeting}</h1>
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
                <button onClick={() => { setNewHabit({ id: null, name: '', desc: '' }); setIsModalOpen(true); }} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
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
                <div className="space-y-3">
                  {habits.map(habit => (
                    <div key={habit.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all hover:shadow-md">
                      <button 
                        onClick={() => toggleHabit(habit.id)}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shrink-0 ${
                          history[dateKey]?.[habit.id] 
                          ? 'bg-emerald-500 text-white scale-95 shadow-inner' 
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-2 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {history[dateKey]?.[habit.id] ? <Check size={24} strokeWidth={3} /> : <div className="w-2 h-2 bg-slate-300 dark:bg-slate-600 rounded-full" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-bold transition-all truncate ${history[dateKey]?.[habit.id] ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                          {habit.name}
                        </h3>
                        {habit.desc && <p className="text-[10px] text-slate-400 truncate uppercase tracking-tight">{habit.desc}</p>}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <div className="flex items-center text-orange-500 gap-1 bg-orange-50 dark:bg-orange-500/10 px-2 py-1 rounded-lg mr-1">
                          <Flame size={14} fill="currentColor" />
                          <span className="text-xs font-bold">{getStreak(habit.id)}</span>
                        </div>
                        <button onClick={() => openEditHabit(habit)} className="p-2 text-slate-300 hover:text-indigo-500 transition-colors">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => deleteHabit(habit.id)} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                          <Trash size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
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

          {/* Pomodoro Focus Tab */}
          {activeTab === 'focus' && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-sm border border-slate-100 dark:border-slate-800 text-center space-y-8 flex flex-col items-center justify-center min-h-[50vh]">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold dark:text-white">
                  {pomoMode === 'work' ? 'Deep Work' : 'Break Time'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pomoMode === 'work' ? 'Focus completely on your task.' : 'Rest and recharge your mind.'}
                </p>
              </div>

              <div className={`text-7xl font-bold font-mono tracking-tighter ${pomoMode === 'work' ? 'text-indigo-600 dark:text-indigo-400' : 'text-emerald-500'}`}>
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
              </div>

              <div className="flex gap-6">
                <button 
                  onClick={() => setIsTimerActive(!isTimerActive)} 
                  className={`p-5 text-white rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 ${pomoMode === 'work' ? 'bg-indigo-600' : 'bg-emerald-500'}`}
                >
                  {isTimerActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
                </button>
                <button 
                  onClick={() => { setIsTimerActive(false); setTimeLeft((pomoMode === 'work' ? activeWorkTime : activeBreakTime) * 60); }} 
                  className="p-5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full shadow-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  <Square size={24} />
                </button>
              </div>
            </div>
          )}

          {/* Stats & Growth Tab */}
          {activeTab === 'stats' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100">Progress Tracker</h3>
                  <select 
                    value={chartRange}
                    onChange={(e) => setChartRange(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-800 dark:text-slate-200 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0 outline-none"
                  >
                    <option value="7d">Last 7 Days</option>
                    <option value="4w">Last 4 Weeks</option>
                    <option value="180d">Last 6 Months</option>
                  </select>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorPct" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? '#334155' : '#f1f5f9'} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} />
                      <YAxis domain={[0, 100]} hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px', backgroundColor: darkMode ? '#1e293b' : '#fff', color: darkMode ? '#f8fafc' : '#000' }}
                        itemStyle={{ color: '#4f46e5', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="pct" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorPct)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-indigo-600 p-4 rounded-3xl text-white">
                  <p className="text-[10px] uppercase font-bold text-indigo-200">Global Score</p>
                  <div className="flex items-end justify-between mt-1">
                    <span className="text-2xl font-bold">{Math.round(chartData.reduce((acc, d) => acc + d.pct, 0) / (chartData.length || 1))}%</span>
                    <Activity size={24} className="opacity-50" />
                  </div>
                </div>
                <div className="bg-emerald-500 p-4 rounded-3xl text-white">
                  <p className="text-[10px] uppercase font-bold text-emerald-100">Tasks Completed</p>
                  <div className="flex items-end justify-between mt-1">
                    <span className="text-2xl font-bold">{todoBin.length}</span>
                    <CheckCircle2 size={24} className="opacity-50" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 space-y-3">
                <h4 className="font-bold text-slate-800 dark:text-slate-100 text-sm flex items-center gap-2">
                  <Lightbulb className="text-amber-500" size={16} /> Productivity Principles
                </h4>
                <div className="space-y-1">
                  {PRINCIPLES.map(p => (
                    <div key={p.id} className="border-b border-slate-50 dark:border-slate-800/50 last:border-0">
                      <button 
                        onClick={() => setExpandedPrinciple(expandedPrinciple === p.id ? null : p.id)}
                        className="w-full flex justify-between items-center py-2"
                      >
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-tight text-left">{p.title}</span>
                        {expandedPrinciple === p.id ? <ChevronUp size={12} className="shrink-0 ml-2"/> : <ChevronDown size={12} className="shrink-0 ml-2"/>}
                      </button>
                      {expandedPrinciple === p.id && (
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 pb-2 leading-relaxed text-left">{p.desc}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <a 
                href="https://ko-fi.com/syncrohabit" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block bg-gradient-to-r from-rose-500 to-pink-500 p-5 rounded-3xl text-white shadow-md hover:shadow-lg transition-all transform hover:-translate-y-1 border border-rose-400"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-white/20 p-3 rounded-2xl shrink-0">
                    <Coffee size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">Buy me a coffee</h4>
                    <p className="text-[10px] text-rose-100 mt-1 leading-tight">If this app helps you stay productive, consider leaving a tip to support its development!</p>
                  </div>
                </div>
              </a>
            </div>
          )}
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-40 flex flex-col transition-colors">
          <div className="flex justify-around items-center px-4 pt-3 pb-2 w-full">
            {[
              { id: 'daily', label: 'Daily', Icon: Target },
              { id: 'tasks', label: 'Matrix', Icon: LayoutGrid },
              { id: 'focus', label: 'Focus', Icon: Timer },
              { id: 'stats', label: 'Stats', Icon: BarChart2 }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center gap-1 transition-colors w-16 ${activeTab === item.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`}
              >
                <item.Icon size={20} />
                <span className="text-[9px] font-bold uppercase tracking-widest">{item.label}</span>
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

                {/* Pomodoro Settings */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-4">
                  <h4 className="font-bold text-xs uppercase text-slate-500 tracking-widest flex items-center gap-2">
                    <Timer size={14}/> Timer Durations
                  </h4>
                  <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 dark:text-slate-400 font-bold">Focus (mins)</label>
                      <input 
                        type="number" 
                        value={pomoWorkTime} 
                        onChange={(e) => setPomoWorkTime(e.target.value)}
                        className="w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 text-sm dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs text-slate-500 dark:text-slate-400 font-bold">Break (mins)</label>
                      <input 
                        type="number" 
                        value={pomoBreakTime} 
                        onChange={(e) => setPomoBreakTime(e.target.value)}
                        className="w-full mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 text-sm dark:text-white outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </div>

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