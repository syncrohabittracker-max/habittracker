import React, { useState, useEffect } from 'react';
import { AdMob, BannerAdSize, BannerAdPosition } from '@capacitor-community/admob';
import { 
  Plus, Check, X, BarChart2, Calendar, Target, 
  ChevronLeft, ChevronRight, Activity, Flame, 
  RotateCcw, Trash2, Trash, ClipboardList, Archive,
  Circle, CheckCircle2, RefreshCw, Lightbulb, ChevronDown, ChevronUp, Quote
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';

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

const PRODUCTIVITY_PRINCIPLES = [
  { id: 'pareto', title: 'Pareto Principle (80/20 Rule)', desc: '80% of your results come from 20% of your efforts. Focus on the vital few tasks that yield the most impact rather than the trivial many.' },
  { id: 'parkinson', title: "Parkinson's Law", desc: 'Work expands to fill the time available for its completion. Set strict, shorter deadlines for yourself to get things done faster.' },
  { id: 'zeigarnik', title: 'Zeigarnik Effect', desc: 'People remember uncompleted tasks better than completed ones. Writing tasks down clears them from your mind and reduces anxiety.' },
  { id: 'twomin', title: '2-Minute Rule', desc: "If a task takes less than two minutes to complete, do it immediately. Don't add it to your list or schedule it for later." }
];

export default function HabitTracker() {
  useEffect(() => {
    const initializeAds = async () => {
      try {
        // 1. Initialize the AdMob engine
        await AdMob.initialize({
          requestTrackingAuthorization: true,
        });

        // 2. Request and show the Test Banner
        await AdMob.showBanner({
          adId: 'ca-app-pub-5754435490623131/2177797735', // Google Real ID For Banner ad
          adSize: BannerAdSize.BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin: 0,
        });
      } catch (error) {
        console.error("Error loading ads:", error);
      }
    };

    initializeAds();
  }, []);
  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem('habits');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [trash, setTrash] = useState(() => {
    const saved = localStorage.getItem('habits_trash');
    return saved ? JSON.parse(saved) : [];
  });

  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('todos');
    return saved ? JSON.parse(saved) : [];
  });

  const [todoBin, setTodoBin] = useState(() => {
    const saved = localStorage.getItem('todo_bin');
    return saved ? JSON.parse(saved) : [];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTrashOpen, setIsTrashOpen] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  const [newHabitDescription, setNewHabitDescription] = useState('');
  const [activeTab, setActiveTab] = useState('daily');
  const [timeRange, setTimeRange] = useState('7days');
  const [newTodoText, setNewTodoText] = useState('');
  const [newTodoPriority, setNewTodoPriority] = useState('q2');
  const [expandedPrinciple, setExpandedPrinciple] = useState(null);

  const [quote, setQuote] = useState(() => {
    const saved = localStorage.getItem('daily_quote');
    const savedDate = localStorage.getItem('quote_date');
    const today = new Date().toDateString();
    if (saved && savedDate === today) return saved;
    const newQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    localStorage.setItem('daily_quote', newQuote);
    localStorage.setItem('quote_date', today);
    return newQuote;
  });

  const refreshQuote = () => {
    let newQuote;
    do {
      newQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    } while (newQuote === quote && QUOTES.length > 1);
    setQuote(newQuote);
    localStorage.setItem('daily_quote', newQuote);
    localStorage.setItem('quote_date', new Date().toDateString());
  };

  const QUADRANTS = {
    q1: { id: 'q1', title: 'Do First', desc: 'Urgent & Important', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', btn: 'hover:bg-red-100', active: 'bg-red-600 text-white border-red-600' },
    q2: { id: 'q2', title: 'Schedule', desc: 'Important, Not Urgent', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', btn: 'hover:bg-blue-100', active: 'bg-blue-600 text-white border-blue-600' },
    q3: { id: 'q3', title: 'Delegate', desc: 'Urgent, Not Important', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', btn: 'hover:bg-amber-100', active: 'bg-amber-500 text-white border-amber-500' },
    q4: { id: 'q4', title: 'Eliminate', desc: 'Not Urgent, Not Important', color: 'text-slate-700', bg: 'bg-slate-100', border: 'border-slate-300', btn: 'hover:bg-slate-200', active: 'bg-slate-700 text-white border-slate-700' }
  };

  const formatDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getTodayString = () => formatDate(new Date());
  const [selectedDate, setSelectedDate] = useState(getTodayString());

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
    localStorage.setItem('habits_trash', JSON.stringify(trash));
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('todo_bin', JSON.stringify(todoBin));
  }, [habits, trash, todos, todoBin]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;
    const newHabit = {
      id: Date.now().toString(),
      name: newHabitName,
      description: newHabitDescription,
      history: {},
      createdAt: getTodayString()
    };
    setHabits([...habits, newHabit]);
    setNewHabitName('');
    setNewHabitDescription('');
    setIsModalOpen(false);
  };

  const toggleHabit = (id, dateStr) => {
    setHabits(habits.map(habit => {
      if (habit.id === id) {
        const newHistory = { ...habit.history };
        if (newHistory[dateStr]) {
          delete newHistory[dateStr];
        } else {
          newHistory[dateStr] = true;
        }
        return { ...habit, history: newHistory };
      }
      return habit;
    }));
  };

  const deleteHabit = (id) => {
    const habitToDelete = habits.find(h => h.id === id);
    if (habitToDelete) {
      const newTrash = [habitToDelete, ...trash].slice(0, 5);
      setTrash(newTrash);
      setHabits(habits.filter(h => h.id !== id));
    }
  };

  const restoreHabit = (id) => {
    const habitToRestore = trash.find(h => h.id === id);
    if (habitToRestore) {
      setHabits([...habits, habitToRestore]);
      setTrash(trash.filter(h => h.id !== id));
    }
  };

  const addTodo = (e) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;
    const newTodo = {
      id: Date.now().toString(),
      text: newTodoText,
      priority: newTodoPriority,
      createdAt: new Date().toLocaleString()
    };
    setTodos([newTodo, ...todos]);
    setNewTodoText('');
    setNewTodoPriority('q2'); // Reset to default "Schedule"
  };

  const completeTodo = (id) => {
    const todoToComplete = todos.find(t => t.id === id);
    if (todoToComplete) {
      setTodoBin([{ ...todoToComplete, completedAt: new Date().toLocaleString() }, ...todoBin]);
      setTodos(todos.filter(t => t.id !== id));
    }
  };

  const deleteFromBin = (id) => {
    setTodoBin(todoBin.filter(t => t.id !== id));
  };

  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(formatDate(d));
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    if (formatDate(d) <= getTodayString()) {
      setSelectedDate(formatDate(d));
    }
  };

  const getHabitStreak = (habit) => {
    let streak = 0;
    let d = new Date();
    let checkDate = getTodayString();
    if (!habit.history[checkDate]) {
      d.setDate(d.getDate() - 1);
      checkDate = formatDate(d);
    }
    while (habit.history[checkDate]) {
      streak++;
      d.setDate(d.getDate() - 1);
      checkDate = formatDate(d);
    }
    return streak;
  };

  const generateChartData = () => {
    const data = [];
    const now = new Date();
    if (timeRange === '7days') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        const dateStr = formatDate(d);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        let completed = 0; let possible = 0;
        habits.forEach(habit => { if (habit.createdAt <= dateStr) { possible++; if (habit.history[dateStr]) completed++; } });
        data.push({ name: dayName, rate: possible === 0 ? 0 : Math.round((completed / possible) * 100) });
      }
    } else if (timeRange === '4weeks') {
      for (let i = 3; i >= 0; i--) {
        let totalRate = 0; let dayCount = 0;
        for (let j = 0; j < 7; j++) {
          const d = new Date(now); d.setDate(d.getDate() - (i * 7 + j));
          const dateStr = formatDate(d);
          let completed = 0; let possible = 0;
          habits.forEach(habit => { if (habit.createdAt <= dateStr) { possible++; if (habit.history[dateStr]) completed++; } });
          if (possible > 0) { totalRate += (completed / possible) * 100; dayCount++; }
        }
        data.push({ name: i === 0 ? 'Now' : `Wk -${i}`, rate: dayCount === 0 ? 0 : Math.round(totalRate / dayCount) });
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = d.toLocaleDateString('en-US', { month: 'short' });
        let totalRate = 0; let dayCount = 0;
        const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        for (let j = 1; j <= daysInMonth; j++) {
          const checkDate = new Date(d.getFullYear(), d.getMonth(), j);
          if (checkDate > now) break;
          const dateStr = formatDate(checkDate);
          let completed = 0; let possible = 0;
          habits.forEach(habit => { if (habit.createdAt <= dateStr) { possible++; if (habit.history[dateStr]) completed++; } });
          if (possible > 0) { totalRate += (completed / possible) * 100; dayCount++; }
        }
        data.push({ name: monthName, rate: dayCount === 0 ? 0 : Math.round(totalRate / dayCount) });
      }
    }
    return data;
  };

  const chartData = generateChartData();

  const getBestStreakData = () => {
    let max = 0;
    let topHabit = null;
    habits.forEach(h => {
      const s = getHabitStreak(h);
      if (s > max) { max = s; topHabit = h; }
      else if (s === max && s > 0 && !topHabit) { topHabit = h; }
    });
    return { max, topHabit };
  };
  
  const bestStreakData = getBestStreakData();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-20">
      {}
      <div className="bg-indigo-600 pb-20 pt-6 px-4 md:pb-24 md:pt-8 md:px-8">
        <div className="max-w-4xl mx-auto flex justify-between items-start">
          <div className="text-white flex-1 pr-2 md:pr-4">
            <div className="flex items-center gap-1.5 md:gap-2 text-indigo-100 mb-1 md:mb-2">
              <Target size={16} className="md:w-5 md:h-5" />
              <span className="text-xs md:text-sm font-semibold tracking-wider uppercase">HabitFlow</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">{getGreeting()}!</h1>
            <p className="text-indigo-100 opacity-80 mt-1 hidden sm:block">You have {habits.length} habits and {todos.length} tasks.</p>
            
            <div className="mt-2 md:mt-4 max-w-md p-2 md:p-3 bg-white/10 rounded-xl border border-white/10 flex items-start gap-2 md:gap-3 backdrop-blur-sm relative group">
              <Quote className="text-indigo-200 shrink-0 mt-0.5" size={14} />
              <p className="text-xs md:text-sm text-indigo-50 italic pr-6 leading-tight md:leading-snug">{quote}</p>
              <button onClick={refreshQuote} className="absolute right-1 top-1 md:right-2 md:top-2 p-1.5 text-indigo-200 hover:text-white hover:bg-white/20 rounded-lg transition-all" title="New quote">
                <RefreshCw size={12} className="md:w-3.5 md:h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button 
              onClick={() => setIsTrashOpen(true)}
              className="p-2 md:p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all border border-white/10"
              title="Habit Trash"
            >
              <Trash2 size={20} className="md:w-[22px] md:h-[22px]" />
            </button>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 md:gap-2 bg-white text-indigo-600 px-3 py-2 md:px-4 md:py-2.5 rounded-xl transition-all font-bold shadow-lg hover:shadow-indigo-500/20 active:scale-95"
            >
              <Plus size={18} className="md:w-5 md:h-5" />
              <span className="hidden sm:inline">New Habit</span>
            </button>
          </div>
        </div>
      </div>

      {}
      <div className="max-w-4xl mx-auto px-4 md:px-8 -mt-12 md:-mt-16 space-y-6">
        <nav className="flex bg-white/80 backdrop-blur shadow-sm p-1.5 rounded-2xl w-fit border border-white/50 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('daily')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'daily' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <Calendar size={18} /> Daily
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'tasks' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <ClipboardList size={18} /> Tasks
          </button>
          <button
            onClick={() => setActiveTab('progress')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${activeTab === 'progress' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-800'}`}
          >
            <BarChart2 size={18} /> Stats
          </button>
        </nav>

        <main className="bg-white rounded-3xl shadow-xl border border-slate-100 p-5 md:p-8 min-h-[500px]">
          {}
          {activeTab === 'daily' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100 gap-4">
                <div className="flex items-center gap-4">
                  <button onClick={handlePrevDay} className="p-2 hover:bg-white rounded-xl shadow-sm text-slate-600 transition-all border border-slate-200">
                    <ChevronLeft size={20} />
                  </button>
                  <div className="text-center min-w-[140px]">
                    <p className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                      {selectedDate === getTodayString() ? "Tracking Today" : "Past Activity"}
                    </p>
                    <span className="text-lg font-bold text-slate-800">
                      {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' })}
                    </span>
                  </div>
                  <button onClick={handleNextDay} disabled={selectedDate === getTodayString()} className={`p-2 rounded-xl transition-all border ${selectedDate === getTodayString() ? 'bg-slate-100 text-slate-300' : 'bg-white text-slate-600 border-slate-200 shadow-sm'}`}>
                    <ChevronRight size={20} />
                  </button>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full font-bold text-sm">
                  <Check size={16} />
                  {habits.filter(h => h.createdAt <= selectedDate && h.history[selectedDate]).length}/{habits.filter(h => h.createdAt <= selectedDate).length} Done
                </div>
              </div>

              <div className="space-y-3">
                {habits.filter(h => h.createdAt <= selectedDate).length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <p>No habits created for this date.</p>
                  </div>
                ) : (
                  habits.filter(h => h.createdAt <= selectedDate).map(habit => {
                    const isCompleted = !!habit.history[selectedDate];
                    return (
                      <div key={habit.id} className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${isCompleted ? 'bg-indigo-50/50 border-indigo-100' : 'bg-white border-slate-200 hover:border-indigo-300'}`}>
                        <div className="flex items-center gap-4 flex-1">
                          <button onClick={() => toggleHabit(habit.id, selectedDate)} className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${isCompleted ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'border-slate-300 bg-white'}`}>
                            {isCompleted && <Check size={18} strokeWidth={3} />}
                          </button>
                          <div className="flex-1">
                            <h3 className={`font-bold text-base ${isCompleted ? 'text-indigo-900/50 line-through' : 'text-slate-800'}`}>{habit.name}</h3>
                            {habit.description && !isCompleted && <p className="text-sm text-slate-500">{habit.description}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1 bg-orange-100 text-orange-600 px-2 py-1 rounded-lg text-xs font-bold">
                            <Flame size={14} /> {getHabitStreak(habit)}
                          </div>
                          <button onClick={() => deleteHabit(habit.id)} className="p-2 text-slate-300 hover:text-red-500 transition-all">
                            <Trash size={18} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {}
          {activeTab === 'tasks' && (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                      <ClipboardList className="text-indigo-600" /> Eisenhower Matrix
                    </h2>
                    <p className="text-slate-500 text-sm">Prioritize tasks based on urgency and importance.</p>
                  </div>
                </div>
                
                {}
                <form onSubmit={addTodo} className="space-y-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTodoText}
                      onChange={(e) => setNewTodoText(e.target.value)}
                      placeholder="Add a new task..."
                      className="flex-1 min-w-0 px-4 py-3 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-xl outline-none transition-all"
                    />
                    <button type="submit" className="shrink-0 bg-indigo-600 text-white px-4 sm:px-5 rounded-xl shadow-md hover:bg-indigo-700 transition-all font-bold">
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {Object.values(QUADRANTS).map(q => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setNewTodoPriority(q.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${newTodoPriority === q.id ? q.active : `bg-white text-slate-600 border-slate-200 ${q.btn}`}`}
                      >
                        {q.title} <span className="font-normal opacity-80 hidden sm:inline">- {q.desc}</span>
                      </button>
                    ))}
                  </div>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {Object.values(QUADRANTS).map(q => (
                    <div key={q.id} className={`rounded-3xl p-5 border-2 ${q.bg} ${q.border} flex flex-col h-full min-h-[160px] shadow-sm`}>
                      <div className="mb-4">
                        <h3 className={`font-black text-lg ${q.color}`}>{q.title}</h3>
                        <p className={`text-xs font-medium opacity-70 ${q.color}`}>{q.desc}</p>
                      </div>
                      <div className="space-y-2 flex-1">
                        {todos.filter(t => (t.priority || 'q2') === q.id).length === 0 ? (
                          <p className={`text-sm italic opacity-50 ${q.color}`}>No tasks here.</p>
                        ) : (
                          todos.filter(t => (t.priority || 'q2') === q.id).map(todo => (
                            <div key={todo.id} className="flex items-start gap-3 bg-white/70 backdrop-blur-sm p-3 rounded-xl border border-white/50 shadow-sm group">
                              <button onClick={() => completeTodo(todo.id)} className={`mt-0.5 shrink-0 opacity-40 hover:opacity-100 transition-all ${q.color} hover:scale-110`}>
                                <Circle size={18} strokeWidth={2.5} />
                              </button>
                              <span className="font-medium text-slate-700 text-sm leading-snug break-words">{todo.text}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {}
                <div className="pt-8 border-t border-slate-100">
                  <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <Lightbulb className="text-amber-500" size={20} /> Mental Models
                  </h2>
                  <div className="grid gap-2">
                    {PRODUCTIVITY_PRINCIPLES.map(p => (
                      <div key={p.id} className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                        <button 
                          onClick={() => setExpandedPrinciple(expandedPrinciple === p.id ? null : p.id)} 
                          className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition-all"
                        >
                          <span className="font-bold text-slate-700 text-sm">{p.title}</span>
                          {expandedPrinciple === p.id ? <ChevronUp size={18} className="text-slate-400 shrink-0" /> : <ChevronDown size={18} className="text-slate-400 shrink-0" />}
                        </button>
                        {expandedPrinciple === p.id && (
                          <div className="px-4 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3 bg-slate-50/50">
                            {p.desc}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {}
              <div className="pt-8 border-t border-slate-100">
                <h2 className="text-xl font-bold text-slate-400 flex items-center gap-2 mb-4">
                  <Archive size={20} /> The Bin (Completed)
                </h2>
                <div className="space-y-2 opacity-60">
                  {todoBin.length === 0 ? (
                    <p className="text-sm text-slate-400 italic px-4">Bin is empty.</p>
                  ) : (
                    todoBin.map(todo => (
                      <div key={todo.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <div className="flex items-center gap-3">
                          <CheckCircle2 size={20} className="text-emerald-500" />
                          <div>
                            <span className="text-sm font-medium text-slate-500 line-through">{todo.text}</span>
                            <p className="text-[10px] text-slate-400">Done: {todo.completedAt}</p>
                          </div>
                        </div>
                        <button onClick={() => deleteFromBin(todo.id)} className="p-2 text-slate-300 hover:text-red-400 transition-all">
                          <X size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {}
          {activeTab === 'progress' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">Your Journey</h2>
                  <p className="text-slate-500">Visualizing your discipline over time.</p>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {['7days', '4weeks', '6months'].map(r => (
                    <button key={r} onClick={() => setTimeRange(r)} className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all ${timeRange === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>
                      {r.replace('days', ' D').replace('weeks', ' W').replace('months', ' M')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] w-full bg-slate-50/50 rounded-3xl p-4 border border-slate-100 shadow-inner">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 11, fill: '#94a3b8'}} dy={10} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#cbd5e1'}} dx={-5} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                    <Area type="monotone" dataKey="rate" stroke="#4f46e5" strokeWidth={4} fill="url(#chartGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-indigo-600 text-white p-5 rounded-3xl">
                  <Activity size={24} className="mb-2 opacity-80" />
                  <p className="text-sm opacity-80 font-medium">Active Habits</p>
                  <p className="text-3xl font-black">{habits.length}</p>
                </div>
                <div className="bg-white border-2 border-slate-100 p-5 rounded-3xl">
                  <Check size={24} className="mb-2 text-emerald-500" />
                  <p className="text-sm text-slate-500 font-medium">Todos Done</p>
                  <p className="text-3xl font-black text-slate-800">{todoBin.length}</p>
                </div>
                <div className="bg-white border-2 border-slate-100 p-5 rounded-3xl flex flex-col justify-between">
                  <div>
                    <Flame size={24} className="mb-2 text-orange-500" />
                    <p className="text-sm text-slate-500 font-medium">Best Streak</p>
                  </div>
                  <div className="mt-2">
                    <p className="text-3xl font-black text-slate-800">
                      {bestStreakData.max} <span className="text-sm font-normal text-slate-400">Days</span>
                    </p>
                    <p className="text-xs font-bold text-orange-500 mt-1 truncate" title={bestStreakData.topHabit?.name}>
                      {bestStreakData.topHabit ? `🔥 ${bestStreakData.topHabit.name}` : 'No streaks yet'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">New Habit</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-400"><X size={20}/></button>
              </div>
              <form onSubmit={handleAddHabit} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Habit Name</label>
                  <input autoFocus type="text" value={newHabitName} onChange={(e) => setNewHabitName(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none" placeholder="e.g., Read 10 pages" required />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Why this habit?</label>
                  <textarea value={newHabitDescription} onChange={(e) => setNewHabitDescription(e.target.value)} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none resize-none h-24" placeholder="To learn new skills..." />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-200 transition-all active:scale-95">Create Habit</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {isTrashOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Habit Trash</h2>
                <button onClick={() => setIsTrashOpen(false)} className="p-2 bg-slate-100 rounded-full text-slate-400"><X size={20}/></button>
              </div>
              <div className="space-y-3">
                {trash.length === 0 ? <p className="text-center py-12 text-slate-400">Trash is empty</p> : trash.map(habit => (
                  <div key={habit.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">{habit.name}</p>
                      <p className="text-xs text-slate-400">Deleted recently</p>
                    </div>
                    <button onClick={() => restoreHabit(habit.id)} className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-sm font-bold"><RotateCcw size={16} /> Restore</button>
                  </div>
                ))}
              </div>
              <button onClick={() => setIsTrashOpen(false)} className="w-full bg-slate-800 text-white font-bold py-4 rounded-2xl">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}