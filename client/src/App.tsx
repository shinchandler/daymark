import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, FormEvent } from 'react';

type Area = 'Gym' | 'Study';
type Page = 'Today' | Area | 'Finance' | 'Tasks';

type Habit = {
  id: string;
  area: Area;
  title: string;
  detail: string;
  completedDates: string[];
};

type Task = {
  id: string;
  title: string;
  area: Page;
  done: boolean;
};

type Expense = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
};

type AppState = {
  habits: Habit[];
  tasks: Task[];
  expenses: Expense[];
  monthlyBudget: number;
};

const STORAGE_KEY = 'daymark-personal-tracker';
const navigation: { name: Page; icon: string }[] = [
  { name: 'Today', icon: '◷' },
  { name: 'Gym', icon: '↗' },
  { name: 'Study', icon: '▤' },
  { name: 'Finance', icon: '$' },
  { name: 'Tasks', icon: '✓' },
];

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createInitialState(): AppState {
  return {
    habits: [
      { id: 'gym-1', area: 'Gym', title: 'Strength session', detail: '45 min · Upper body', completedDates: [] },
      { id: 'gym-2', area: 'Gym', title: 'Get some steps in', detail: '8,000 steps', completedDates: [] },
      { id: 'study-1', area: 'Study', title: 'Deep work block', detail: 'One focused hour', completedDates: [] },
      { id: 'study-2', area: 'Study', title: 'Read something useful', detail: '20 pages', completedDates: [] },
    ],
    tasks: [
      { id: 'task-1', title: 'Plan the week ahead', area: 'Tasks', done: false },
      { id: 'task-2', title: 'Prep meals for tomorrow', area: 'Gym', done: false },
    ],
    expenses: [],
    monthlyBudget: 1800,
  };
}

function readSavedState(): { state: AppState; error: boolean } {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { state: createInitialState(), error: false };
    const value: unknown = JSON.parse(saved);
    if (
      typeof value !== 'object'
      || value === null
      || !('habits' in value)
      || !Array.isArray(value.habits)
      || !('tasks' in value)
      || !Array.isArray(value.tasks)
      || !('expenses' in value)
      || !Array.isArray(value.expenses)
      || !('monthlyBudget' in value)
      || typeof value.monthlyBudget !== 'number'
    ) {
      throw new Error('Saved tracker data is not valid.');
    }
    return { state: value as AppState, error: false };
  } catch {
    return { state: createInitialState(), error: true };
  }
}

function App() {
  const [initial] = useState(readSavedState);
  const [data, setData] = useState(initial.state);
  const [page, setPage] = useState<Page>('Today');
  const [storageError, setStorageError] = useState(initial.error);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [data]);

  const today = localDate();
  const todaysHabits = data.habits.filter((habit) => habit.completedDates.includes(today)).length;
  const completedTasks = data.tasks.filter((task) => task.done).length;
  const totalToday = data.habits.length + data.tasks.length;
  const doneToday = todaysHabits + completedTasks;
  const progress = totalToday ? Math.round((doneToday / totalToday) * 100) : 0;
  const monthExpenses = data.expenses.filter((expense) => expense.date.slice(0, 7) === today.slice(0, 7));
  const spent = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  function toggleHabit(id: string) {
    setData((current) => ({
      ...current,
      habits: current.habits.map((habit) => {
        if (habit.id !== id) return habit;
        const alreadyDone = habit.completedDates.includes(today);
        return {
          ...habit,
          completedDates: alreadyDone
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      }),
    }));
  }

  function addHabit(area: Area, title: string, detail: string) {
    setData((current) => ({
      ...current,
      habits: [...current.habits, { id: crypto.randomUUID(), area, title, detail, completedDates: [] }],
    }));
  }

  function toggleTask(id: string) {
    setData((current) => ({
      ...current,
      tasks: current.tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task),
    }));
  }

  function addTask(title: string, area: Page) {
    setData((current) => ({
      ...current,
      tasks: [...current.tasks, { id: crypto.randomUUID(), title, area, done: false }],
    }));
  }

  function removeTask(id: string) {
    setData((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== id) }));
  }

  function addExpense(title: string, category: string, amount: number) {
    setData((current) => ({
      ...current,
      expenses: [{ id: crypto.randomUUID(), title, category, amount, date: today }, ...current.expenses],
    }));
  }

  function removeExpense(id: string) {
    setData((current) => ({
      ...current,
      expenses: current.expenses.filter((expense) => expense.id !== id),
    }));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('Today'); }}>
          <span className="brand-mark">d</span>
          <span className="brand-copy"><strong>daymark</strong><small>YOUR LIFE, IN MOTION</small></span>
        </a>

        <div className="nav-caption">YOUR SPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              className={`nav-item ${page === item.name ? 'active' : ''}`}
              key={item.name}
              onClick={() => setPage(item.name)}
            >
              <span className={`nav-icon icon-${item.name.toLowerCase()}`}>{item.icon}</span>
              <span>{item.name}</span>
              {item.name === 'Tasks' && data.tasks.some((task) => !task.done) && (
                <span className="nav-count">{data.tasks.filter((task) => !task.done).length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-spark">✳</span>
            <strong>Small steps add up.</strong>
            <p>Show up for today. The rest will follow.</p>
          </div>
          <div className="profile">
            <div className="avatar">Y</div>
            <div><strong>Your personal space</strong><small>Saved on this device</small></div>
            <span className="online-dot" aria-label="Local storage active" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>MY SPACE</span><b>/</b><strong>{page}</strong></div>
          <div className="topbar-right">
            <span className="today-date">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <div className="avatar top-avatar">Y</div>
          </div>
        </header>

        <div className="content">
          {storageError && (
            <div className="storage-warning" role="status">
              Your tracker data could not be saved or read. Check your browser storage settings.
            </div>
          )}
          {page === 'Today' && (
            <TodayPage
              habits={data.habits}
              tasks={data.tasks}
              onToggleHabit={toggleHabit}
              onToggleTask={toggleTask}
              onNavigate={setPage}
              doneToday={doneToday}
              totalToday={totalToday}
              progress={progress}
              spent={spent}
              budget={data.monthlyBudget}
            />
          )}
          {(page === 'Gym' || page === 'Study') && (
            <HabitPage
              area={page}
              habits={data.habits.filter((habit) => habit.area === page)}
              onToggle={toggleHabit}
              onAdd={(title, detail) => addHabit(page, title, detail)}
            />
          )}
          {page === 'Finance' && (
            <FinancePage
              expenses={monthExpenses}
              spent={spent}
              budget={data.monthlyBudget}
              onBudgetChange={(monthlyBudget) => setData((current) => ({ ...current, monthlyBudget }))}
              onAddExpense={addExpense}
              onRemoveExpense={removeExpense}
            />
          )}
          {page === 'Tasks' && (
            <TasksPage tasks={data.tasks} onToggle={toggleTask} onAdd={addTask} onRemove={removeTask} />
          )}
        </div>
        <footer className="footer"><span>YOUR LIFE, ONE DAY AT A TIME.</span><span>PRIVATE BY DESIGN · SAVED LOCALLY</span></footer>
      </main>
    </div>
  );
}

type TodayPageProps = {
  habits: Habit[];
  tasks: Task[];
  onToggleHabit: (id: string) => void;
  onToggleTask: (id: string) => void;
  onNavigate: (page: Page) => void;
  doneToday: number;
  totalToday: number;
  progress: number;
  spent: number;
  budget: number;
};

function TodayPage(props: TodayPageProps) {
  const { habits, tasks, onToggleHabit, onToggleTask, onNavigate, doneToday, totalToday, progress, spent, budget } = props;
  return (
    <>
      <section className="welcome-row">
        <div>
          <div className="eyebrow">YOUR DAILY CHECK-IN</div>
          <h1>A fresh start, <span>today.</span></h1>
          <p>Make a little progress in the things that matter to you.</p>
        </div>
        <div className="date-card"><span className="date-card-icon">✳</span><span><small>TODAY IS</small><strong>{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</strong></span></div>
      </section>

      <section className="hero-card">
        <div className="hero-copy">
          <div className="hero-label"><span className="live-dot" /> TODAY'S MOMENTUM</div>
          <h2>You're building<br />a good day.</h2>
          <p>Every check-in is a promise you kept to yourself.</p>
          <button className="hero-link" onClick={() => onNavigate('Tasks')}>See today's plan <span>↗</span></button>
        </div>
        <div className="hero-progress">
          <div className="progress-ring" style={{ '--progress': `${progress}%` } as CSSProperties}>
            <div className="ring-inner"><strong>{progress}<small>%</small></strong><span>COMPLETE</span></div>
          </div>
          <div className="ring-caption"><strong>{doneToday} of {totalToday}</strong><span>daily check-ins done</span></div>
        </div>
        <div className="hero-decoration decoration-one" />
        <div className="hero-decoration decoration-two" />
      </section>

      <section className="overview-stats">
        <StatCard icon="↗" label="GYM CHECK-INS" value={`${habits.filter((habit) => habit.area === 'Gym' && habit.completedDates.includes(localDate())).length} / ${habits.filter((habit) => habit.area === 'Gym').length}`} note="Keep your body moving" tone="orange" />
        <StatCard icon="▤" label="STUDY SESSIONS" value={`${habits.filter((habit) => habit.area === 'Study' && habit.completedDates.includes(localDate())).length} / ${habits.filter((habit) => habit.area === 'Study').length}`} note="A little learning daily" tone="blue" />
        <StatCard icon="$" label="MONTHLY SPEND" value={currency(spent)} note={`${currency(Math.max(0, budget - spent))} left in your budget`} tone="green" />
      </section>

      <div className="dashboard-grid">
        <section className="panel today-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">MAKE IT COUNT</div><h2>Today's habits</h2></div>
            <button className="text-link" onClick={() => onNavigate('Gym')}>All habits <span>→</span></button>
          </div>
          <div className="habit-preview">
            {habits.slice(0, 4).map((habit) => <HabitRow key={habit.id} habit={habit} onToggle={onToggleHabit} />)}
            {habits.length === 0 && <p className="empty-note">Add a habit in Gym or Study to start your daily routine.</p>}
          </div>
        </section>
        <section className="panel tasks-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">ON YOUR MIND</div><h2>Task list</h2></div>
            <button className="text-link" onClick={() => onNavigate('Tasks')}>View all <span>→</span></button>
          </div>
          <div className="task-preview">
            {tasks.filter((task) => !task.done).slice(0, 4).map((task) => (
              <button className="task-row" key={task.id} onClick={() => onToggleTask(task.id)}>
                <span className="check-box" /><span className="task-title">{task.title}</span><span className={`task-tag tag-${task.area.toLowerCase()}`}>{task.area}</span>
              </button>
            ))}
            {tasks.every((task) => task.done) && <div className="empty-note">All clear. Enjoy the breathing room.</div>}
          </div>
          <button className="add-task-link" onClick={() => onNavigate('Tasks')}><span>+</span> Add a task</button>
        </section>
      </div>

      <section className="nudge-card">
        <span className="nudge-icon">✦</span>
        <div><strong>Consistency over intensity.</strong><p>You don't have to do it all. Just do one thing that moves you forward.</p></div>
        <button aria-label="Go to study" onClick={() => onNavigate('Study')}>↗</button>
      </section>
    </>
  );
}

function StatCard({ icon, label, value, note, tone }: { icon: string; label: string; value: string; note: string; tone: string }) {
  return <article className="stat-card"><span className={`stat-icon ${tone}`}>{icon}</span><div className="stat-label">{label}</div><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>;
}

function HabitRow({ habit, onToggle }: { habit: Habit; onToggle: (id: string) => void }) {
  const done = habit.completedDates.includes(localDate());
  return (
    <button className={`habit-row ${done ? 'is-done' : ''}`} onClick={() => onToggle(habit.id)}>
      <span className={`check-box ${done ? 'checked' : ''}`}>{done ? '✓' : ''}</span>
      <span className="habit-copy"><strong>{habit.title}</strong><small>{habit.detail}</small></span>
      <span className={`habit-area ${habit.area.toLowerCase()}`}>{habit.area}</span>
    </button>
  );
}

function HabitPage({ area, habits, onToggle, onAdd }: { area: Area; habits: Habit[]; onToggle: (id: string) => void; onAdd: (title: string, detail: string) => void }) {
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const done = habits.filter((habit) => habit.completedDates.includes(localDate())).length;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), detail.trim() || (area === 'Gym' ? 'Your movement goal' : 'Your learning goal'));
    setTitle('');
    setDetail('');
  }

  return (
    <>
      <PageIntro eyebrow={area === 'Gym' ? 'MOVE WITH PURPOSE' : 'MAKE ROOM TO GROW'} title={area === 'Gym' ? 'Your gym routine.' : 'Your study space.'} description={area === 'Gym' ? 'A stronger you, one session at a time.' : 'Small, focused sessions turn into real progress.'} />
      <section className={`area-banner ${area.toLowerCase()}-banner`}>
        <span className="area-banner-icon">{area === 'Gym' ? '↗' : '▤'}</span>
        <div><span className="eyebrow">TODAY'S PROGRESS</span><strong>{done}<small> / {habits.length} completed</small></strong></div>
        <div className="banner-progress"><span style={{ width: `${habits.length ? done / habits.length * 100 : 0}%` }} /></div>
        <span className="banner-quote">{area === 'Gym' ? 'Stronger every day.' : 'Keep your curiosity.'}</span>
      </section>
      <section className="panel section-panel">
        <div className="panel-heading"><div><div className="eyebrow">YOUR DAILY ROUTINE</div><h2>Today's check-ins</h2></div><span className="subtle-count">{done} done today</span></div>
        <div className="habit-list">
          {habits.map((habit) => <HabitRow key={habit.id} habit={habit} onToggle={onToggle} />)}
          {habits.length === 0 && <p className="empty-note">Nothing here yet. Add your first check-in below.</p>}
        </div>
        <form className="add-form habit-form" onSubmit={submit}>
          <div className="input-wrap"><span>＋</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={`Add a ${area.toLowerCase()} habit...`} aria-label="New habit name" /></div>
          <input className="detail-input" value={detail} onChange={(event) => setDetail(event.target.value)} placeholder="A small detail (optional)" aria-label="Habit detail" />
          <button className="primary-button" type="submit">Add habit</button>
        </form>
      </section>
      <section className="tip-card"><span>✦</span><p><strong>A note to yourself</strong><br />Make your goal small enough that you can show up even on a busy day.</p></section>
    </>
  );
}

function TasksPage({ tasks, onToggle, onAdd, onRemove }: { tasks: Task[]; onToggle: (id: string) => void; onAdd: (title: string, area: Page) => void; onRemove: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<Page>('Tasks');
  const pending = tasks.filter((task) => !task.done);
  const completed = tasks.filter((task) => task.done);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), area);
    setTitle('');
  }

  return (
    <>
      <PageIntro eyebrow="CLEAR YOUR HEAD" title="Your task list." description="Get it out of your head and into a plan. One thing at a time." />
      <section className="panel tasks-page-panel">
        <div className="panel-heading"><div><div className="eyebrow">UP NEXT</div><h2>{pending.length} things to do</h2></div><span className="subtle-count">{completed.length} completed</span></div>
        <form className="add-form task-form" onSubmit={submit}>
          <div className="input-wrap"><span>＋</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What's on your mind?" aria-label="New task" /></div>
          <select value={area} onChange={(event) => setArea(event.target.value as Page)} aria-label="Task category">
            <option>Tasks</option><option>Gym</option><option>Study</option><option>Finance</option>
          </select>
          <button className="primary-button" type="submit">Add task</button>
        </form>
        <div className="task-list">
          {pending.map((task) => <TaskItem key={task.id} task={task} onToggle={onToggle} onRemove={onRemove} />)}
          {pending.length === 0 && <div className="empty-state"><span>✦</span><strong>Nothing urgent right now.</strong><p>Enjoy a little space, or add something to your list.</p></div>}
        </div>
        {completed.length > 0 && (
          <details className="completed-section">
            <summary>Completed <span>{completed.length}</span></summary>
            {completed.map((task) => <TaskItem key={task.id} task={task} onToggle={onToggle} onRemove={onRemove} />)}
          </details>
        )}
      </section>
    </>
  );
}

function TaskItem({ task, onToggle, onRemove }: { task: Task; onToggle: (id: string) => void; onRemove: (id: string) => void }) {
  return (
    <div className={`task-item ${task.done ? 'is-done' : ''}`}>
      <button className={`check-box ${task.done ? 'checked' : ''}`} onClick={() => onToggle(task.id)} aria-label={task.done ? 'Mark task incomplete' : 'Complete task'}>{task.done ? '✓' : ''}</button>
      <span className="task-title">{task.title}</span>
      <span className={`task-tag tag-${task.area.toLowerCase()}`}>{task.area}</span>
      <button className="remove-button" onClick={() => onRemove(task.id)} aria-label={`Delete ${task.title}`}>×</button>
    </div>
  );
}

function FinancePage({ expenses, spent, budget, onBudgetChange, onAddExpense, onRemoveExpense }: { expenses: Expense[]; spent: number; budget: number; onBudgetChange: (value: number) => void; onAddExpense: (title: string, category: string, amount: number) => void; onRemoveExpense: (id: string) => void }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Everyday');
  const remaining = budget - spent;
  const monthName = new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;
    onAddExpense(title.trim(), category, numericAmount);
    setTitle('');
    setAmount('');
  }

  return (
    <>
      <PageIntro eyebrow="MONEY, WITH INTENTION" title="Your finances." description="A simple view of what comes in and goes out. No judgment, just awareness." />
      <section className="finance-overview">
        <div className="budget-card">
          <div className="budget-top"><span className="eyebrow">{monthName.toUpperCase()} BUDGET</span><span className="budget-symbol">$</span></div>
          <div className="budget-numbers"><strong>{currency(remaining)}</strong><span>remaining</span></div>
          <div className="budget-track"><span style={{ width: `${Math.min(100, budget > 0 ? spent / budget * 100 : 0)}%` }} /></div>
          <div className="budget-meta"><span>{currency(spent)} spent</span><span>of {currency(budget)}</span></div>
          <label className="budget-edit">Monthly budget <span>$ <input type="number" min="0" step="50" value={budget} onChange={(event) => onBudgetChange(Math.max(0, Number(event.target.value)))} aria-label="Monthly budget" /></span></label>
        </div>
        <div className="finance-side-card"><span className="finance-side-icon">✳</span><span className="eyebrow">A GENTLE REMINDER</span><h2>Know where it goes.</h2><p>Logging a purchase is enough. You don't need to be perfect with money to make progress.</p></div>
      </section>
      <section className="panel expense-panel">
        <div className="panel-heading"><div><div className="eyebrow">KEEP A LIGHT RECORD</div><h2>Add an expense</h2></div></div>
        <form className="add-form expense-form" onSubmit={submit}>
          <div className="input-wrap"><span>＋</span><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What did you spend on?" aria-label="Expense name" /></div>
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Expense category"><option>Everyday</option><option>Food</option><option>Home</option><option>Transport</option><option>Health</option><option>Other</option></select>
          <label className="amount-input"><span>$</span><input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" aria-label="Expense amount" /></label>
          <button className="primary-button" type="submit">Log expense</button>
        </form>
      </section>
      <section className="panel expense-history">
        <div className="panel-heading"><div><div className="eyebrow">THIS MONTH</div><h2>Recent spending</h2></div><span className="subtle-count">{expenses.length} {expenses.length === 1 ? 'entry' : 'entries'}</span></div>
        {expenses.length > 0 ? expenses.slice(0, 8).map((expense) => (
          <div className="expense-row" key={expense.id}>
            <span className="expense-avatar">{expense.category.slice(0, 1)}</span>
            <span className="expense-name"><strong>{expense.title}</strong><small>{expense.category} · {new Date(`${expense.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></span>
            <strong className="expense-amount">−{currency(expense.amount)}</strong>
            <button className="remove-button" onClick={() => onRemoveExpense(expense.id)} aria-label={`Delete ${expense.title}`}>×</button>
          </div>
        )) : <div className="empty-note expense-empty">No expenses logged this month. Add one above when you're ready.</div>}
      </section>
    </>
  );
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <section className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></section>;
}

function currency(amount: number) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(amount);
}

export default App;
