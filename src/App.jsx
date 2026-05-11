import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Check, X, BarChart2, Calendar, Target, 
  ChevronLeft, ChevronRight, Activity, Flame, 
  RotateCcw, Trash2, Trash, ClipboardList, Archive,
  Circle, CheckCircle2, RefreshCw, Lightbulb, ChevronDown, ChevronUp, Quote,
  LayoutGrid, Clock, Briefcase, Coffee, Sun, Sunrise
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
  "Small disciplines repeated with consistency every day lead to great achievements. - John C. Maxwell",
  "If you spend too much time thinking about a thing, you'll never get it done. - Bruce Lee"
];

const PRINCIPLES = [
  { id: 'pareto', title: 'Pareto Principle (80/20 Rule)', desc: '80% of your results come from 20% of your efforts. Focus on the vital few tasks that yield the most impact.' },
  { id: 'parkinson', title: "Parkinson's Law", desc: 'Work expands to fill the time available for its completion. Set strict, shorter deadlines to work faster.' },
  { id: 'eat-frog', title: 'Eat the Frog', desc: 'Tackle your most difficult and important task first thing in the morning when your willpower is highest.' },
  { id: 'pomodoro', title: 'Pomodoro Technique', desc: 'Work in focused 25-minute intervals, followed by a 5-minute break to maintain high cognitive function.' },
  { id: 'time-block', title: 'Time Blocking', desc: 'Assign specific time slots in your calendar for distinct tasks or categories of work.' },
  { id: 'zeigarnik', title: 'Zeigarnik Effect', desc: 'Unfinished tasks stay in your mind. Write them down to clear mental space and reduce stress.' },
  { id: 'two-min', title: 'The 2-Minute Rule', desc: "If a task takes less than 2 minutes, do it immediately instead of scheduling it." }
];

// FIXED: Explicitly defining Tailwind classes prevents them from being purged
const QUADRANTS = [
  { k: 'do', l: 'Do First', desc: 'Urgent & Important', icon: Target, headerBg: 'bg-rose-500', lightBg: 'bg-rose-50', textCol: 'text-rose-600', borderCol: 'border-rose-200' },
  { k: 'schedule', l: 'Schedule', desc: 'Important, Not Urgent', icon: Calendar, headerBg: 'bg-indigo-500', lightBg: 'bg-indigo-50', textCol: 'text-indigo-600', borderCol: 'border-indigo-200' },
  { k: 'delegate', l: 'Delegate', desc: 'Urgent, Not Important', icon: Activity, headerBg: 'bg-amber-500', lightBg: 'bg-amber-50', textCol: 'text-amber-600', borderCol: 'border-amber-200' },
  { k: 'eliminate', l: 'Eliminate', desc: 'Neither', icon: Trash2, headerBg: 'bg-slate-500', lightBg: 'bg-slate-50', textCol: 'text-slate-600', borderCol: 'border-slate-200' },
];

export default function App() {
  // --- States ---
  const [habits, setHabits] = useState(() => JSON.parse(localStorage.getItem('habits') || '[]'));
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('habit_history') || '{}'));
  const [trash, setTrash] = useState(() => JSON.parse(localStorage.getItem('habits_trash') || '[]'));
  const [todos, setTodos] = useState(() => JSON.parse(localStorage.getItem('todos') || '[]'));
  const [todoBin, setTodoBin] = useState(() => JSON.parse(localStorage.getItem('todo_bin') || '[]'));
  
  const [activeTab, setActiveTab] = useState('daily');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(Math.floor(Math.random() * QUOTES.length));
  const [chartRange, setChartRange] = useState('7d');
  const [expandedPrinciple, setExpandedPrinciple] = useState(null);

  const [newHabit, setNewHabit] = useState({ name: '', desc: '' });
  const [newTodo, setNewTodo] = useState({ text: '', quadrant: 'schedule' });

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
    localStorage.setItem('habits', JSON.stringify(habits));
    localStorage.setItem('habit_history', JSON.stringify(history));
    localStorage.setItem('habits_trash', JSON.stringify(trash));
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('todo_bin', JSON.stringify(todoBin));
  }, [habits, history, trash, todos, todoBin]);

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

  const addHabit = () => {
    if (!newHabit.name.trim()) return;
    const habit = { ...newHabit, id: Date.now(), createdAt: new Date().toISOString() };
    setHabits([...habits, habit]);
    setNewHabit({ name: '', desc: '' });
    setIsModalOpen(false);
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

  const addTodo = () => {
    if (!newTodo.text.trim()) return;
    setTodos([{ ...newTodo, id: Date.now() }, ...todos]);
    setNewTodo({ ...newTodo, text: '' });
  };

  const completeTodo = (id) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    setTodoBin([{ ...todo, completedAt: new Date().toLocaleString() }, ...todoBin].slice(0, 20));
    setTodos(todos.filter(t => t.id !== id));
  };

  const deleteFromBin = (id) => {
    setTodoBin(todoBin.filter(t => t.id !== id));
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-36">
      {/* Reduced bottom padding to fix overlap */}
      <header className="bg-indigo-600 pt-6 pb-8 px-4 text-white shadow-lg relative">
        <div className="max-w-md mx-auto">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <GIcon size={20} className="text-indigo-200" />
              <h1 className="text-xl font-bold tracking-tight">{greeting}</h1>
            </div>
            <div className="flex gap-2">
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
              <button onClick={() => setIsModalOpen(true)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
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

      {/* Reduced negative margin from -mt-6 to -mt-4 to lift the header off the card */}
      <main className="max-w-md mx-auto -mt-4 px-4 space-y-6 relative z-10">
        
        {activeTab === 'daily' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm p-4 flex justify-between items-center border border-slate-100">
              <button onClick={() => {
                const d = new Date(currentDate);
                d.setDate(d.getDate() - 1);
                setCurrentDate(d);
              }} className="p-2 hover:bg-slate-50 rounded-full"><ChevronLeft /></button>
              <div className="text-center">
                <p className="font-bold text-slate-800">
                  {currentDate.toDateString() === new Date().toDateString() ? 'Today' : currentDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
              </div>
              <button onClick={() => {
                const d = new Date(currentDate);
                d.setDate(d.getDate() + 1);
                setCurrentDate(d);
              }} className="p-2 hover:bg-slate-50 rounded-full"><ChevronRight /></button>
            </div>

            {habits.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <Target className="mx-auto mb-2 opacity-20" size={48} />
                <p>No habits yet. Tap + to start!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {habits.map(habit => (
                  <div key={habit.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transition-all hover:shadow-md">
                    <button 
                      onClick={() => toggleHabit(habit.id)}
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                        history[dateKey]?.[habit.id] 
                        ? 'bg-emerald-500 text-white scale-95 shadow-inner' 
                        : 'bg-slate-100 text-slate-400 border-2 border-slate-200'
                      }`}
                    >
                      {history[dateKey]?.[habit.id] ? <Check size={24} strokeWidth={3} /> : <div className="w-2 h-2 bg-slate-300 rounded-full" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h3 className={`font-bold transition-all truncate ${history[dateKey]?.[habit.id] ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {habit.name}
                      </h3>
                      {habit.desc && <p className="text-[10px] text-slate-400 truncate uppercase tracking-tight">{habit.desc}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center text-orange-500 gap-1 bg-orange-50 px-2 py-1 rounded-lg">
                        <Flame size={14} fill="currentColor" />
                        <span className="text-xs font-bold">{getStreak(habit.id)}</span>
                      </div>
                      <button onClick={() => deleteHabit(habit.id)} className="p-1 text-slate-200 hover:text-rose-500 transition-colors">
                        <Trash size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
              <div className="flex gap-2 mb-4">
                <input 
                  type="text" 
                  value={newTodo.text}
                  onChange={(e) => setNewTodo({...newTodo, text: e.target.value})}
                  placeholder="Task title..."
                  className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 min-w-0"
                />
                <button onClick={addTodo} className="bg-indigo-600 hover:bg-indigo-700 transition-colors text-white px-5 rounded-xl shadow-lg shrink-0 flex items-center justify-center">
                  <Plus size={20} />
                </button>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                {QUADRANTS.map(q => (
                  <button 
                    key={q.k}
                    onClick={() => setNewTodo({...newTodo, quadrant: q.k})}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all ${
                      newTodo.quadrant === q.k 
                        ? `${q.borderCol} ${q.lightBg} ${q.textCol} shadow-sm scale-105` 
                        : 'bg-white border-slate-50 text-slate-400 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <q.icon size={16} className="mb-1" />
                    <span className="text-[8px] sm:text-[9px] uppercase tracking-wider font-bold text-center leading-tight">{q.l}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {QUADRANTS.map(q => (
                <div key={q.k} className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm flex flex-col h-full">
                  <div className={`${q.headerBg} text-white px-4 py-3 flex justify-between items-center shadow-inner`}>
                    <div className="flex items-center gap-2">
                      <q.icon size={14} />
                      <span className="text-[11px] font-bold uppercase tracking-widest">{q.l}</span>
                    </div>
                    <span className="text-[9px] bg-white/20 px-2 py-0.5 rounded-full font-medium tracking-wide">
                      {q.desc}
                    </span>
                  </div>
                  
                  <div className="p-3 space-y-2 bg-slate-50/30 flex-1">
                    {todos.filter(t => t.quadrant === q.k).length === 0 ? (
                      <div className="h-full flex items-center justify-center min-h-[3rem]">
                        <p className="text-[11px] text-slate-300 italic text-center">No tasks</p>
                      </div>
                    ) : (
                      todos.filter(t => t.quadrant === q.k).map(todo => (
                        <div key={todo.id} className="flex items-start gap-3 p-2 bg-white border border-slate-100 shadow-sm hover:shadow-md rounded-xl group transition-all">
                          <button onClick={() => completeTodo(todo.id)} className="text-slate-300 hover:text-emerald-500 transition-colors shrink-0 mt-0.5">
                            <Circle size={18} />
                          </button>
                          <span className="text-xs text-slate-700 flex-1 break-words leading-relaxed">{todo.text}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-3">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Lightbulb className="text-amber-500" size={16} /> Productivity Principles
              </h4>
              <div className="space-y-1">
                {PRINCIPLES.map(p => (
                  <div key={p.id} className="border-b border-slate-50 last:border-0">
                    <button 
                      onClick={() => setExpandedPrinciple(expandedPrinciple === p.id ? null : p.id)}
                      className="w-full flex justify-between items-center py-2"
                    >
                      <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tight">{p.title}</span>
                      {expandedPrinciple === p.id ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
                    </button>
                    {expandedPrinciple === p.id && (
                      <p className="text-[10px] text-slate-400 pb-2 leading-relaxed">{p.desc}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {todoBin.length > 0 && (
              <div className="bg-slate-100 rounded-2xl p-4">
                <h4 className="text-[10px] font-bold text-slate-500 mb-3 uppercase tracking-widest flex items-center gap-2">
                  <Archive size={14} /> Completed History
                </h4>
                <div className="space-y-2">
                  {todoBin.map(t => (
                    <div key={t.id} className="bg-white/50 p-2 rounded-lg flex items-center gap-3 border border-white/40">
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-slate-500 line-through truncate">{t.text}</p>
                        <p className="text-[8px] text-slate-400 uppercase">{t.completedAt}</p>
                      </div>
                      <button onClick={() => deleteFromBin(t.id)} className="p-1 text-slate-300 hover:text-rose-500 transition-colors">
                        <Trash size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-slate-800">Progress Tracker</h3>
                <select 
                  value={chartRange}
                  onChange={(e) => setChartRange(e.target.value)}
                  className="bg-slate-50 border-none text-[10px] font-bold rounded-lg px-2 py-1 focus:ring-0"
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
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} />
                    <YAxis domain={[0, 100]} hide />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '10px' }}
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

            {/* Support / Tip Card */}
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

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-100 z-40 flex flex-col">
        <div className="flex justify-around items-center px-6 pt-3 pb-2 w-full">
          {[
            { id: 'daily', label: 'Daily', Icon: Target },
            { id: 'tasks', label: 'Matrix', Icon: LayoutGrid },
            { id: 'stats', label: 'Stats', Icon: BarChart2 }
          ].map(item => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 transition-colors ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <item.Icon size={20} />
              <span className="text-[9px] font-bold uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </div>
        <div className="h-[50px] w-full bg-slate-100 border-t border-slate-200 flex items-center justify-center shadow-inner">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Ad Space</span>
        </div>
      </nav>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <h2 className="text-xl font-bold text-slate-800 mb-4">New Habit</h2>
            <div className="space-y-4">
              <input 
                type="text"
                placeholder="Name your habit..."
                className="w-full bg-slate-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500"
                value={newHabit.name}
                onChange={e => setNewHabit({...newHabit, name: e.target.value})}
              />
              <input 
                type="text"
                placeholder="Short description (Optional)"
                className="w-full bg-slate-50 border-none rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500"
                value={newHabit.desc}
                onChange={e => setNewHabit({...newHabit, desc: e.target.value})}
              />
              <div className="flex gap-3">
                <button onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-400">Cancel</button>
                <button onClick={addHabit} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isTrashOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-md rounded-t-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom duration-300 pb-24">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-800">Recycle Bin</h2>
              <button onClick={() => setIsTrashOpen(false)} className="p-2 bg-slate-100 rounded-full"><X size={20}/></button>
            </div>
            <div className="space-y-3">
              {trash.length === 0 ? (
                <p className="text-center text-slate-400 py-8 italic text-sm">No recently deleted items.</p>
              ) : (
                trash.map(t => (
                  <div key={t.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <span className="font-bold text-slate-600 text-sm">{t.name}</span>
                    <button onClick={() => restoreHabit(t.id)} className="flex items-center gap-2 text-indigo-600 font-bold text-[10px] uppercase">
                      <RotateCcw size={14} /> Restore
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}