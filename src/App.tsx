import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowRight,
  Atom,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock3,
  Download,
  FileUp,
  GraduationCap,
  Home,
  LibraryBig,
  Palette,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Target,
  Trash2,
  X,
} from "lucide-react";
import {
  BACKUP_VERSION,
  parseBackup,
  type ExamType,
  type Subject,
  type Task,
  type TaskPriority,
  type Topic,
} from "./data/studyData";
import { useStudyData } from "./store/StudyDataContext";
import AppearanceDrawer from "./components/AppearanceDrawer";

type SubjectEditor = {
  kind: "subject";
  id?: string;
  title: string;
  examType: ExamType;
  examDate: string;
  coverGradient: string;
};
type TopicEditor = { kind: "topic"; subjectId: string; id?: string; title: string };
type TaskEditor = {
  kind: "task";
  subjectId: string;
  topicId: string;
  id?: string;
  title: string;
  isCompleted: boolean;
  priority: TaskPriority;
  notes: string;
};
type Editor = SubjectEditor | TopicEditor | TaskEditor;
type TaskFilter = "all" | "pending" | "completed";

function dayLabel(days: number): string {
  const lastTwoDigits = days % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return "дней";
  if (days % 10 === 1) return "день";
  if (days % 10 >= 2 && days % 10 <= 4) return "дня";
  return "дней";
}

function countWord(count: number, one: string, few: string, many: string): string {
  const lastTwoDigits = count % 100;
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) return many;
  if (count % 10 === 1) return one;
  if (count % 10 >= 2 && count % 10 <= 4) return few;
  return many;
}

const gradients = [
  { name: "Солнечный коралл", value: "linear-gradient(115deg, #dca72d 0%, #ef9562 49%, #df7285 100%)" },
  { name: "Персиковый закат", value: "linear-gradient(115deg, #edb13c 0%, #e99478 43%, #c96a91 100%)" },
  { name: "Лавандовый вечер", value: "linear-gradient(115deg, #eab96a 0%, #c688ac 53%, #8079c5 100%)" },
  { name: "Мятное утро", value: "linear-gradient(115deg, #e6ca6b 0%, #90b793 52%, #5d94a6 100%)" },
];

function makeSubjectEditor(subject?: Subject): SubjectEditor {
  return {
    kind: "subject",
    id: subject?.id,
    title: subject?.title ?? "",
    examType: subject?.examType ?? "Экзамен",
    examDate: subject?.examDate ?? "",
    coverGradient: subject?.coverGradient ?? gradients[0].value,
  };
}

type SubjectPageProps = {
  subject: Subject;
  onEditSubject: () => void;
  onDeleteSubject: () => void;
  onAddTopic: () => void;
  onEditTopic: (topic: Topic) => void;
  onDeleteTopic: (topic: Topic) => void;
  onQuickAddTask: (topicId: string, title: string) => void;
  onEditTask: (topic: Topic, task: Task) => void;
  onDeleteTask: (topic: Topic, task: Task) => void;
  onToggleTask: (topic: Topic, task: Task) => void;
};

function SubjectPage({
  subject,
  onEditSubject,
  onDeleteSubject,
  onAddTopic,
  onEditTopic,
  onDeleteTopic,
  onQuickAddTask,
  onEditTask,
  onDeleteTask,
  onToggleTask,
}: SubjectPageProps) {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [quickTopicId, setQuickTopicId] = useState<string | null>(null);
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const subjectTasks = subject.topics.flatMap((topic) => topic.tasks);
  const completedTasks = subjectTasks.filter((task) => task.isCompleted).length;
  const progress = subjectTasks.length ? Math.round((completedTasks / subjectTasks.length) * 100) : 0;
  const isClosed = subjectTasks.length > 0 && completedTasks === subjectTasks.length;
  const filterOptions: { value: TaskFilter; label: string; count: number }[] = [
    { value: "all", label: "Все", count: subjectTasks.length },
    { value: "pending", label: "Осталось сделать", count: subjectTasks.filter((task) => !task.isCompleted).length },
    { value: "completed", label: "Выполненные", count: completedTasks },
  ];

  function submitQuickTask(event: FormEvent<HTMLFormElement>, topicId: string) {
    event.preventDefault();
    const title = quickTaskTitle.trim();
    if (!title) return;
    onQuickAddTask(topicId, title);
    setQuickTaskTitle("");
  }

  return (
    <div className="subject-detail-page">
      <section className="subject-album-header">
        <div className="album-cover-art" style={{ background: subject.coverGradient }} aria-hidden="true">
          <div className="album-cover-orbit album-cover-orbit--one" />
          <div className="album-cover-orbit album-cover-orbit--two" />
          <span className="album-cover-mark">
            {subject.examType === "Курсовая" ? <BookOpen size={58} strokeWidth={1.35} /> : <Atom size={58} strokeWidth={1.35} />}
          </span>
          <span className="album-cover-shine" />
        </div>
        <div className="album-header-info">
          <div className="album-overline"><span>УЧЕБНЫЙ ПЛЕЙЛИСТ</span><span className="album-overline-dot" /></div>
          <div className="album-badges">
            <span className="album-type-badge"><GraduationCap size={14} />{subject.examType}</span>
            {isClosed && <span className="subject-closed-badge"><Check size={12} />Предмет закрыт</span>}
          </div>
          <h1>{subject.title}</h1>
          <p className="album-description">
            {subject.examDate
              ? `Дата сдачи: ${new Date(`${subject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}`
              : "Дата сдачи не указана"}
            <span>·</span>{subject.topics.length} {countWord(subject.topics.length, "подтема", "подтемы", "подтем")}
          </p>
          <div className="album-progress-meta">
            <span>ПРОГРЕСС ПОДГОТОВКИ</span>
            <span><strong>{completedTasks}</strong> / {subjectTasks.length} задач <b>{progress}%</b></span>
          </div>
          <div className="album-progress-track"><span style={{ width: `${progress}%` }} /></div>
          <div className="album-header-actions">
            <button className="album-primary-button" onClick={onAddTopic}><Plus size={17} />Добавить подтему</button>
            <button className="album-secondary-button" onClick={onEditSubject}><Pencil size={15} />Изменить</button>
            <button className="album-delete-button" onClick={onDeleteSubject} aria-label={`Удалить предмет ${subject.title}`}><Trash2 size={16} /></button>
          </div>
        </div>
      </section>

      <section className="album-topics-section">
        <div className="album-topics-heading">
          <div>
            <span className="dashboard-kicker">ТВОЙ ПЛАН ПОДГОТОВКИ</span>
            <h2>Подтемы и задачи <span>{subject.topics.length}</span></h2>
          </div>
          <div className="task-filter" role="group" aria-label="Фильтр задач">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                className={filter === option.value ? "is-active" : ""}
                onClick={() => setFilter(option.value)}
                aria-pressed={filter === option.value}
              >
                {option.label}<span>{option.count}</span>
              </button>
            ))}
          </div>
        </div>

        {subject.topics.length > 0 ? (
          <div className="album-topic-list">
            {subject.topics.map((topic) => {
              const topicCompleted = topic.tasks.filter((task) => task.isCompleted).length;
              const visibleTasks = topic.tasks.filter((task) =>
                filter === "all" ||
                (filter === "pending" && !task.isCompleted) ||
                (filter === "completed" && task.isCompleted),
              );
              return (
                <section className="album-topic" key={topic.id}>
                  <div className="album-topic-header">
                    <div className="album-topic-title">
                      <span className="album-topic-marker"><BookOpen size={16} /></span>
                      <div><h3>{topic.title}</h3><span>{topicCompleted} / {topic.tasks.length} выполнено</span></div>
                    </div>
                    <div className="album-topic-actions">
                      <button className="album-add-task-button" onClick={() => {
                        setQuickTopicId(topic.id);
                        setQuickTaskTitle("");
                      }}><Plus size={15} />Добавить задачу</button>
                      <button className="small-icon-button" onClick={() => onEditTopic(topic)} aria-label={`Изменить подтему ${topic.title}`}><Pencil size={14} /></button>
                      <button className="small-icon-button is-danger" onClick={() => onDeleteTopic(topic)} aria-label={`Удалить подтему ${topic.title}`}><Trash2 size={14} /></button>
                    </div>
                  </div>

                  {quickTopicId === topic.id && (
                    <form className="quick-task-form" onSubmit={(event) => submitQuickTask(event, topic.id)}>
                      <Plus size={17} />
                      <input
                        autoFocus
                        maxLength={120}
                        value={quickTaskTitle}
                        onChange={(event) => setQuickTaskTitle(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") {
                            setQuickTopicId(null);
                            setQuickTaskTitle("");
                          }
                        }}
                        placeholder="Название задачи — нажми Enter, чтобы добавить"
                        aria-label={`Новая задача в подтеме ${topic.title}`}
                      />
                      <button type="submit" disabled={!quickTaskTitle.trim()} aria-label="Добавить задачу"><Check size={16} /></button>
                      <button type="button" className="quick-task-cancel" onClick={() => setQuickTopicId(null)} aria-label="Отменить добавление задачи"><X size={15} /></button>
                    </form>
                  )}

                  <div className="album-task-list">
                    {visibleTasks.length > 0 ? visibleTasks.map((task) => (
                      <div className={`album-task-row ${task.isCompleted ? "is-completed" : ""}`} key={task.id}>
                        <button
                          className={`task-toggle ${task.isCompleted ? "is-checked" : ""}`}
                          onClick={() => onToggleTask(topic, task)}
                          aria-label={task.isCompleted ? `Отметить невыполненной: ${task.title}` : `Отметить выполненной: ${task.title}`}
                          aria-pressed={task.isCompleted}
                        >
                          {task.isCompleted ? <Check size={13} /> : <Circle size={17} />}
                        </button>
                        <div className="album-task-copy">
                          <span className="album-task-title">{task.title}</span>
                          {task.notes && <span className="album-task-note">{task.notes}</span>}
                        </div>
                        {task.priority === "Важный" && <span className="album-task-priority" title="Важная задача" aria-label="Важная задача"><Star size={15} fill="currentColor" /></span>}
                        <div className="inline-actions task-actions">
                          <button className="small-icon-button" onClick={() => onEditTask(topic, task)} aria-label={`Изменить задачу ${task.title}`}><Pencil size={14} /></button>
                          <button className="small-icon-button is-danger" onClick={() => onDeleteTask(topic, task)} aria-label={`Удалить задачу ${task.title}`}><Trash2 size={14} /></button>
                        </div>
                      </div>
                    )) : (
                      <p className="album-topic-empty">
                        {topic.tasks.length === 0 ? "В этой подтеме пока нет задач." : "Нет задач для выбранного фильтра."}
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="album-empty-topics">
            <span><BookOpen size={23} /></span>
            <strong>Подтем пока нет</strong>
            <p>Разбей подготовку на небольшие темы и добавь первые задачи.</p>
            <button className="album-primary-button" onClick={onAddTopic}><Plus size={16} />Добавить подтему</button>
          </div>
        )}
      </section>
    </div>
  );
}

function App() {
  const { subjects, storageError, createSubject, updateSubject, deleteSubject,
    createTopic, updateTopic, deleteTopic, createTask, updateTask, deleteTask, importData } = useStudyData();
  const importInput = useRef<HTMLInputElement>(null);
  const [activeNav, setActiveNav] = useState("home");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const timer = window.setTimeout(
      () => setToday(new Date()),
      tomorrow.getTime() - today.getTime(),
    );
    return () => window.clearTimeout(timer);
  }, [today]);

  const tasks = subjects.flatMap((subject) => subject.topics.flatMap((topic) => topic.tasks));
  const completedTasks = tasks.filter((task) => task.isCompleted).length;
  const overallProgress = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const selectedSubject = subjects.find((subject) => subject.id === activeNav);
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const nextExamSubject = subjects
    .filter((subject): subject is Subject & { examDate: string } =>
      subject.examType === "Экзамен" && Boolean(subject.examDate && subject.examDate >= todayISO),
    )
    .sort((left, right) => left.examDate.localeCompare(right.examDate))[0];
  const daysUntilExam = nextExamSubject
    ? Math.max(
        0,
        Math.round(
          (Date.parse(`${nextExamSubject.examDate}T00:00:00`) -
            new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
            86_400_000,
        ),
      )
    : null;
  const priorityTasks = subjects.flatMap((subject) =>
    subject.topics.flatMap((topic) =>
      topic.tasks
        .filter((task) => task.priority === "Важный" && !task.isCompleted)
        .map((task) => ({ subject, topic, task })),
    ),
  );

  function showEditor(nextEditor: Editor) {
    setFeedback(null);
    setEditor(nextEditor);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor) return;
    const title = editor.title.trim();
    if (!title) return;

    if (editor.kind === "subject") {
      const fields = {
        title,
        examType: editor.examType,
        examDate: editor.examDate || undefined,
        coverGradient: editor.coverGradient,
      };
      if (editor.id) updateSubject(editor.id, fields);
      else createSubject({ ...fields, topics: [] });
    } else if (editor.kind === "topic") {
      if (editor.id) updateTopic(editor.subjectId, editor.id, { title });
      else createTopic(editor.subjectId, { title, tasks: [] });
    } else {
      const fields = {
        title,
        isCompleted: editor.isCompleted,
        priority: editor.priority,
        notes: editor.notes,
      };
      if (editor.id) updateTask(editor.subjectId, editor.topicId, editor.id, fields);
      else createTask(editor.subjectId, editor.topicId, fields);
    }

    setEditor(null);
  }

  function removeSubject(subject: Subject) {
    if (window.confirm(`Удалить предмет «${subject.title}» вместе со всеми подтемами и задачами?`)) {
      deleteSubject(subject.id);
      if (activeNav === subject.id) setActiveNav("home");
    }
  }

  function removeTopic(subject: Subject, topic: Topic) {
    if (window.confirm(`Удалить подтему «${topic.title}» вместе со всеми задачами?`)) {
      deleteTopic(subject.id, topic.id);
    }
  }

  function removeTask(subject: Subject, topic: Topic, task: Task) {
    if (window.confirm(`Удалить задачу «${task.title}»?`)) {
      deleteTask(subject.id, topic.id, task.id);
    }
  }

  function exportData() {
    const backup = {
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      subjects,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `session-study-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback({ type: "success", message: "Резервная копия скачана." });
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    try {
      const json = await file.text();
      const imported = parseBackup(json);
      if (window.confirm("Импорт заменит текущий список предметов. Продолжить?")) {
        importData(imported);
        setActiveNav("home");
        setFeedback({ type: "success", message: "Данные успешно импортированы и сохранены." });
      }
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Не удалось импортировать файл.",
      });
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Сессия — главная">
          <span className="brand-mark"><GraduationCap size={22} strokeWidth={2.5} /></span>
          <span className="brand-name">сессия</span>
        </a>

        <div className="sidebar-label">МЕНЮ</div>
        <nav className="main-nav" aria-label="Основная навигация">
          <button className={`nav-item ${activeNav === "home" ? "is-active" : ""}`} onClick={() => setActiveNav("home")}>
            <Home size={20} /><span>Главная</span><span className="nav-active-dot" />
          </button>
          <button className={`nav-item ${activeNav === "subjects" ? "is-active" : ""}`} onClick={() => setActiveNav("subjects")}>
            <LibraryBig size={20} /><span>Все предметы</span>
          </button>
        </nav>

        <div className="sidebar-divider" />
        <div className="sidebar-label">МОИ ПРЕДМЕТЫ</div>
        <nav className="subject-nav" aria-label="Мои предметы">
          {subjects.slice(0, 5).map((subject) => (
            <button
              className={`subject-nav-item ${activeNav === subject.id ? "is-active" : ""}`}
              key={subject.id}
              onClick={() => setActiveNav(subject.id)}
            >
              <span className="mini-subject-icon" style={{ background: subject.coverGradient }}>
                {subject.examType === "Курсовая" ? <BookOpen size={15} /> : <Atom size={15} />}
              </span>
              <span>{subject.title}</span>
            </button>
          ))}
        </nav>

        <button className="add-subject-button" aria-label="Добавить предмет" onClick={() => showEditor(makeSubjectEditor())}>
          <Plus size={19} strokeWidth={2.5} /><span>Добавить предмет</span>
        </button>

        <div className="sidebar-data-actions">
          <button className="sidebar-data-button" aria-label="Экспорт данных (JSON)" onClick={exportData}>
            <Download size={17} /><span>Экспорт данных (JSON)</span>
          </button>
          <button className="sidebar-data-button" aria-label="Импорт данных" onClick={() => importInput.current?.click()}>
            <FileUp size={17} /><span>Импорт данных</span>
          </button>
          <input ref={importInput} className="visually-hidden" type="file" accept=".json,application/json" onChange={handleImport} />
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={17} /></div>
            <p>Маленькие шаги — большой результат</p>
            <span>Ты справишься!</span>
          </div>
        </div>
      </aside>

      <nav className="mobile-tab-bar" aria-label="Нижняя навигация">
        <button
          className={`mobile-tab-item ${activeNav === "home" ? "is-active" : ""}`}
          onClick={() => setActiveNav("home")}
          aria-current={activeNav === "home" ? "page" : undefined}
        >
          <Home size={20} /><span>Главная</span>
        </button>
        <button
          className={`mobile-tab-item ${activeNav === "subjects" ? "is-active" : ""}`}
          onClick={() => setActiveNav("subjects")}
          aria-current={activeNav === "subjects" ? "page" : undefined}
        >
          <LibraryBig size={20} /><span>Предметы</span>
        </button>
        {selectedSubject && (
          <button
            className="mobile-tab-item is-active"
            onClick={() => setActiveNav(selectedSubject.id)}
            aria-current="page"
            aria-label={`Текущий предмет: ${selectedSubject.title}`}
          >
            {selectedSubject.examType === "Курсовая" ? <BookOpen size={20} /> : <Atom size={20} />}
            <span>{selectedSubject.title}</span>
          </button>
        )}
        <button className="mobile-tab-item mobile-tab-add" onClick={() => showEditor(makeSubjectEditor())}>
          <Plus size={20} /><span>Добавить</span>
        </button>
      </nav>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Учебный план</span><ChevronRight size={15} />
            <strong>{activeNav === "subjects" ? "Все предметы" : selectedSubject?.title ?? "Главная"}</strong>
          </div>
          <div className="topbar-actions">
            <span className="today-label">{today.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" })}</span>
            <button
              className="appearance-trigger"
              type="button"
              aria-label="Открыть настройки внешнего вида"
              aria-haspopup="dialog"
              aria-expanded={appearanceOpen}
              onClick={() => setAppearanceOpen(true)}
            >
              <Palette size={16} /><span>Оформление</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          {storageError && <div className="feedback-banner is-error" role="alert">{storageError}</div>}
          {feedback && (
            <div className={`feedback-banner ${feedback.type === "error" ? "is-error" : ""}`} role={feedback.type === "error" ? "alert" : "status"}>
              <span>{feedback.message}</span>
              <button onClick={() => setFeedback(null)} aria-label="Закрыть уведомление"><X size={15} /></button>
            </div>
          )}

          {activeNav === "home" ? (
            <div className="dashboard-page">
              <section className="dashboard-hero" aria-label="Общий прогресс сессии">
                <div className="hero-orbit hero-orbit--one" />
                <div className="hero-orbit hero-orbit--two" />
                <div className="hero-waveform" aria-hidden="true">
                  {[22, 38, 28, 52, 34, 64, 42, 75, 48, 86, 54, 72, 39, 62, 33, 50, 26, 43, 21].map((height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  ))}
                </div>
                <div className="hero-copy">
                  <div className="hero-kicker"><span className="hero-kicker-dot" /> ТВОЯ СЕССИЯ · 2026</div>
                  <h1>Поймай свой<br /><span>учебный ритм</span></h1>
                  <p>Каждый закрытый пункт — ещё один шаг к свободному лету.</p>
                  <div className="hero-progress-summary">
                    <div className="hero-progress-number">{overallProgress}<span>%</span></div>
                    <div className="hero-progress-details">
                      <strong>подготовка уже позади</strong>
                      <span>{completedTasks} из {tasks.length} задач выполнено</span>
                    </div>
                  </div>
                  <div className="hero-progress-track"><span style={{ width: `${overallProgress}%` }} /></div>
                </div>
                <div className="hero-exam">
                  <div className="hero-exam-top"><span><CalendarDays size={15} /> БЛИЖАЙШИЙ ЭКЗАМЕН</span><span className="hero-exam-dot" /></div>
                  {nextExamSubject ? (
                    <>
                      <div className="hero-countdown">
                        <strong>{daysUntilExam ?? 0}</strong>
                        <span>{daysUntilExam === 0 ? "сегодня" : dayLabel(daysUntilExam ?? 0)}</span>
                      </div>
                      <p className="hero-exam-subject">{nextExamSubject.title}</p>
                      <span className="hero-exam-date">{new Date(`${nextExamSubject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}</span>
                    </>
                  ) : (
                    <div className="hero-no-exam"><strong>Пока без дат</strong><span>Добавь дату экзамена в карточке предмета.</span></div>
                  )}
                  <div className="hero-exam-decoration"><Target size={88} strokeWidth={0.75} /></div>
                </div>
                <div className="hero-label"><Sparkles size={14} /> ШАГ ЗА ШАГОМ</div>
              </section>

              <section className="dashboard-section playlist-section">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="dashboard-kicker">ТВОЯ УЧЁБА, ТВОЙ ПЛЕЙЛИСТ</span>
                    <h2>Плейлисты сессии</h2>
                    <p>Предметы и прогресс подготовки</p>
                  </div>
                  <button className="dashboard-link" onClick={() => setActiveNav("subjects")}>Все предметы <ArrowRight size={16} /></button>
                </div>
                {subjects.length > 0 ? (
                  <div className="playlist-grid">
                    {subjects.map((subject) => {
                      const subjectTasks = subject.topics.flatMap((topic) => topic.tasks);
                      const done = subjectTasks.filter((task) => task.isCompleted).length;
                      const progress = subjectTasks.length ? Math.round((done / subjectTasks.length) * 100) : 0;
                      const isClosed = subjectTasks.length > 0 && done === subjectTasks.length;
                      return (
                        <button className="playlist-card" key={subject.id} onClick={() => setActiveNav(subject.id)} aria-label={`Открыть предмет ${subject.title}`}>
                          <span className="playlist-cover" style={{ background: subject.coverGradient }}>
                            <span className="playlist-cover-glow" />
                            <span className="playlist-cover-top"><span>СЕССИЯ · {subject.examType.toUpperCase()}</span><ArrowRight size={17} /></span>
                            <span className="playlist-cover-art">{subject.examType === "Курсовая" ? <BookOpen size={43} strokeWidth={1.4} /> : <Atom size={43} strokeWidth={1.4} />}</span>
                            <span className="playlist-cover-bottom"><CalendarDays size={13} />{subject.examDate ? new Date(`${subject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) : "Дата не указана"}</span>
                          </span>
                          <span className="playlist-card-info">
                            {isClosed && <span className="subject-closed-badge"><Check size={12} />Предмет закрыт</span>}
                            <span className="playlist-card-subtitle">{subject.topics.length} {countWord(subject.topics.length, "тема", "темы", "тем")} · {subjectTasks.length} {countWord(subjectTasks.length, "задача", "задачи", "задач")}</span>
                            <strong>{subject.title}</strong>
                            <span className="playlist-progress"><span style={{ width: `${progress}%` }} /></span>
                            <span className="playlist-progress-label"><span>{done} из {subjectTasks.length} выполнено</span><b>{progress}%</b></span>
                          </span>
                        </button>
                      );
                    })}
                    <button className="playlist-add-card" onClick={() => showEditor(makeSubjectEditor())}>
                      <span className="playlist-add-icon"><Plus size={21} /></span>
                      <strong>Создать плейлист</strong>
                      <span>Добавить предмет</span>
                    </button>
                  </div>
                ) : (
                  <button className="dashboard-empty-card" onClick={() => showEditor(makeSubjectEditor())}>
                    <Plus size={20} />Добавь первый предмет
                  </button>
                )}
              </section>

              <section className="dashboard-section priority-section">
                <div className="dashboard-section-heading">
                  <div>
                    <span className="dashboard-kicker">СЕГОДНЯ В ФОКУСЕ</span>
                    <h2><span className="priority-flame">✳</span> Горит</h2>
                    <p>Важные задачи из всех предметов</p>
                  </div>
                  <span className="priority-count">{priorityTasks.length} {countWord(priorityTasks.length, "задача", "задачи", "задач")}</span>
                </div>
                <div className="priority-panel">
                  {priorityTasks.length > 0 ? (
                    <div className="priority-task-list">
                      {priorityTasks.map(({ subject, topic, task }) => (
                        <div className="priority-task-row" key={task.id}>
                          <button className="priority-task-check" onClick={() => updateTask(subject.id, topic.id, task.id, { isCompleted: true })} aria-label={`Отметить выполненной: ${task.title}`}>
                            <Check size={16} />
                          </button>
                          <div className="priority-task-copy">
                            <strong>{task.title}</strong>
                            <span>{subject.title}<i>·</i>{topic.title}</span>
                          </div>
                          {task.notes && <span className="priority-task-note" title={task.notes}>{task.notes}</span>}
                          <span className="priority-task-tag"><Star size={12} fill="currentColor" /> ВАЖНО</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="priority-empty"><span><Check size={18} /></span><div><strong>Всё важное закрыто</strong><p>Отличная работа — можешь выдохнуть.</p></div></div>
                  )}
                </div>
              </section>
            </div>
          ) : selectedSubject ? (
            <SubjectPage
              key={selectedSubject.id}
              subject={selectedSubject}
              onEditSubject={() => showEditor(makeSubjectEditor(selectedSubject))}
              onDeleteSubject={() => removeSubject(selectedSubject)}
              onAddTopic={() => showEditor({ kind: "topic", subjectId: selectedSubject.id, title: "" })}
              onEditTopic={(topic) => showEditor({ kind: "topic", subjectId: selectedSubject.id, id: topic.id, title: topic.title })}
              onDeleteTopic={(topic) => removeTopic(selectedSubject, topic)}
              onQuickAddTask={(topicId, title) => createTask(selectedSubject.id, topicId, { title, isCompleted: false, priority: "Обычный", notes: "" })}
              onEditTask={(topic, task) => showEditor({ kind: "task", subjectId: selectedSubject.id, topicId: topic.id, ...task })}
              onDeleteTask={(topic, task) => removeTask(selectedSubject, topic, task)}
              onToggleTask={(topic, task) => updateTask(selectedSubject.id, topic.id, task.id, { isCompleted: !task.isCompleted })}
            />
          ) : (
            <>
              <section className="welcome-row">
                <div>
                  <div className="eyebrow"><span /> ЗИМНЯЯ СЕССИЯ 2026</div>
                  <h1>Готовимся к сессии <span className="wave">✦</span></h1>
                  <p className="welcome-subtitle">Пора сделать ещё один шаг к цели.</p>
                </div>
                <div className="calendar-chip">
                  <CalendarDays size={17} />
                  <span>{daysUntilExam === null
                    ? "Экзамен не запланирован"
                    : <>До экзамена <strong>{daysUntilExam === 0 ? "сегодня" : `${daysUntilExam} ${dayLabel(daysUntilExam)}`}</strong></>}
                  </span>
                </div>
              </section>

              <section className="overview-grid" aria-label="Общая статистика">
                <div className="overview-card progress-overview">
                  <div className="overview-heading">
                    <div><span className="card-kicker">ОБЩИЙ ПРОГРЕСС</span><div className="overview-number">{overallProgress}<span>%</span></div></div>
                    <div className="progress-ring" style={{ background: `conic-gradient(var(--accent-color) ${overallProgress}%, var(--track-color) 0)` }}>
                      <div className="progress-ring-inner"><Check size={19} /></div>
                    </div>
                  </div>
                  <div className="progress-track"><span style={{ width: `${overallProgress}%` }} /></div>
                  <div className="overview-foot"><span>{completedTasks} из {tasks.length} задач выполнено</span><span className="positive-note">Отличный темп!</span></div>
                </div>
                <div className="overview-card compact-overview">
                  <div className="stat-icon stat-icon--yellow"><BookOpen size={19} /></div>
                  <div className="card-kicker">ПРЕДМЕТЫ</div>
                  <div className="stat-value">{subjects.length}<span> {countWord(subjects.length, "предмет", "предмета", "предметов")}</span></div>
                  <div className="stat-caption">в твоём учебном плане</div>
                </div>
                <div className="overview-card compact-overview">
                  <div className="stat-icon stat-icon--coral"><Clock3 size={19} /></div>
                  <div className="card-kicker">БЛИЖАЙШИЙ ЭКЗАМЕН</div>
                  <div className="stat-value">{nextExamSubject?.examDate ? new Date(`${nextExamSubject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) : "—"}</div>
                  <div className="stat-caption">{nextExamSubject?.title ?? "Добавь дату сдачи"}</div>
                </div>
              </section>

              <section className="subjects-section">
                <div className="section-heading">
                  <div><h2>Твои предметы</h2><p>Темы, задачи и прогресс подготовки</p></div>
                  <button className="text-button" onClick={() => showEditor(makeSubjectEditor())}><Plus size={16} /> Новый предмет</button>
                </div>

                {subjects.length === 0 ? (
                  <div className="empty-state"><BookOpen size={25} /><strong>Пока нет предметов</strong><span>Создай первый предмет, чтобы начать подготовку.</span><button className="add-subject-button" onClick={() => showEditor(makeSubjectEditor())}><Plus size={17} />Добавить предмет</button></div>
                ) : (
                  <div className="subjects-grid">
                    {(selectedSubject ? [selectedSubject] : subjects).map((subject) => {
                      const subjectTasks = subject.topics.flatMap((topic) => topic.tasks);
                      const done = subjectTasks.filter((task) => task.isCompleted).length;
                      const progress = subjectTasks.length ? Math.round((done / subjectTasks.length) * 100) : 0;
                      const isClosed = subjectTasks.length > 0 && done === subjectTasks.length;
                      return (
                        <article className="subject-card" key={subject.id}>
                          <div className="subject-art" style={{ background: subject.coverGradient }}>
                            <div className="art-glow" />
                            <span className="art-icon">{subject.examType === "Курсовая" ? <BookOpen size={30} /> : <Atom size={30} />}</span>
                            <span className="exam-pill"><CalendarDays size={13} />{subject.examType}{subject.examDate ? ` · ${new Date(`${subject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}` : ""}</span>
                            <div className="subject-actions">
                              <button className="subject-more" onClick={() => showEditor(makeSubjectEditor(subject))} aria-label={`Изменить предмет ${subject.title}`}><Pencil size={15} /></button>
                              <button className="subject-more" onClick={() => removeSubject(subject)} aria-label={`Удалить предмет ${subject.title}`}><Trash2 size={15} /></button>
                            </div>
                          </div>
                          <div className="subject-card-content">
                            <div className="subject-title-row"><div><span className="subject-subtitle">{subject.examType}{subject.examDate ? ` · ${new Date(`${subject.examDate}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long" })}` : ""}</span><h3>{subject.title}</h3></div><span className="subject-percent">{progress}%</span></div>
                            <div className="subject-progress-track"><span style={{ width: `${progress}%` }} /></div>
                            <div className="subject-meta">
                              <span>{done} из {subjectTasks.length} задач выполнено</span>
                              {isClosed ? <span className="subject-closed-badge"><Check size={11} />Предмет закрыт</span> : <span>Подготовка</span>}
                            </div>

                            <div className="topics-list">
                              {subject.topics.map((topic) => (
                                <section className="topic-section" key={topic.id}>
                                  <div className="topic-heading">
                                    <span><ChevronDown size={14} />{topic.title}</span>
                                    <div className="inline-actions">
                                      <button className="small-icon-button" onClick={() => showEditor({ kind: "task", subjectId: subject.id, topicId: topic.id, title: "", isCompleted: false, priority: "Обычный", notes: "" })} aria-label={`Добавить задачу в ${topic.title}`}><Plus size={14} /></button>
                                      <button className="small-icon-button" onClick={() => showEditor({ kind: "topic", subjectId: subject.id, id: topic.id, title: topic.title })} aria-label={`Изменить подтему ${topic.title}`}><Pencil size={13} /></button>
                                      <button className="small-icon-button is-danger" onClick={() => removeTopic(subject, topic)} aria-label={`Удалить подтему ${topic.title}`}><Trash2 size={13} /></button>
                                    </div>
                                  </div>
                                  {topic.tasks.length === 0 && <span className="empty-topic">Задач пока нет</span>}
                                  {topic.tasks.map((task) => (
                                    <div className="task-row" key={task.id}>
                                      <button className={`task-toggle ${task.isCompleted ? "is-checked" : ""}`} onClick={() => updateTask(subject.id, topic.id, task.id, { isCompleted: !task.isCompleted })} aria-label={task.isCompleted ? "Отметить невыполненной" : "Отметить выполненной"}>
                                        {task.isCompleted ? <Check size={12} /> : <Circle size={16} />}
                                      </button>
                                      <span className={task.isCompleted ? "task-title is-done" : "task-title"}>{task.title}</span>
                                      {task.priority === "Важный" && <span className="priority-badge"><Star size={11} />Важная</span>}
                                      {task.notes && <span className="task-note" title={task.notes}>{task.notes}</span>}
                                      <div className="inline-actions task-actions">
                                        <button className="small-icon-button" onClick={() => showEditor({ kind: "task", subjectId: subject.id, topicId: topic.id, ...task })} aria-label={`Изменить задачу ${task.title}`}><Pencil size={13} /></button>
                                        <button className="small-icon-button is-danger" onClick={() => removeTask(subject, topic, task)} aria-label={`Удалить задачу ${task.title}`}><Trash2 size={13} /></button>
                                      </div>
                                    </div>
                                  ))}
                                </section>
                              ))}
                            </div>
                            <div className="subject-card-actions">
                              <button className="open-subject" onClick={() => setActiveNav(subject.id)}><BookOpen size={15} />Открыть предмет<ArrowRight size={14} /></button>
                              <button className="open-subject open-subject--secondary" onClick={() => showEditor({ kind: "topic", subjectId: subject.id, title: "" })}><Plus size={15} />Добавить подтему</button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                    <button className="new-subject-card" onClick={() => showEditor(makeSubjectEditor())}>
                      <span className="new-subject-icon"><Plus size={21} /></span><strong>Добавить предмет</strong><span>Начни планировать подготовку</span>
                    </button>
                  </div>
                )}
              </section>
            </>
          )}

          <footer className="page-footer"><span>Твоя сессия — под контролем</span><span>Сделано для больших целей <span className="footer-spark">✦</span></span></footer>
        </div>
      </main>

      <AppearanceDrawer open={appearanceOpen} onClose={() => setAppearanceOpen(false)} />

      {editor && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditor(null); }}>
          <form className="editor-modal" role="dialog" aria-modal="true" onSubmit={handleSave} aria-labelledby="editor-title">
            <div className="modal-heading">
              <div><span className="card-kicker">{editor.id ? "РЕДАКТИРОВАНИЕ" : "НОВАЯ ЗАПИСЬ"}</span><h2 id="editor-title">{editor.kind === "subject" ? (editor.id ? "Изменить предмет" : "Новый предмет") : editor.kind === "topic" ? (editor.id ? "Изменить подтему" : "Новая подтема") : editor.id ? "Изменить задачу" : "Новая задача"}</h2></div>
              <button type="button" className="icon-button" onClick={() => setEditor(null)} aria-label="Закрыть"><X size={19} /></button>
            </div>
            <label className="form-field"><span>{editor.kind === "subject" ? "Название предмета" : editor.kind === "topic" ? "Название подтемы" : "Название задачи"}</span>
              <input autoFocus required maxLength={120} value={editor.title} onChange={(event) => setEditor({ ...editor, title: event.target.value })} placeholder={editor.kind === "subject" ? "Например, Математический анализ" : editor.kind === "topic" ? "Например, Практика" : "Что нужно сделать?"} />
            </label>

            {editor.kind === "subject" && (
              <>
                <label className="form-field"><span>Тип сдачи</span><select value={editor.examType} onChange={(event) => setEditor({ ...editor, examType: event.target.value as ExamType })}><option>Экзамен</option><option>Зачет</option><option>Курсовая</option></select></label>
                <label className="form-field"><span>Дата сдачи <small>необязательно</small></span><input type="date" value={editor.examDate} onChange={(event) => setEditor({ ...editor, examDate: event.target.value })} /></label>
                <fieldset className="gradient-picker"><legend>Обложка</legend><div>{gradients.map((gradient) => <button type="button" key={gradient.value} title={gradient.name} aria-label={gradient.name} className={`gradient-swatch ${editor.coverGradient === gradient.value ? "is-selected" : ""}`} style={{ background: gradient.value }} onClick={() => setEditor({ ...editor, coverGradient: gradient.value })}>{editor.coverGradient === gradient.value && <Check size={16} />}</button>)}</div></fieldset>
              </>
            )}

            {editor.kind === "task" && (
              <>
                <label className="form-field"><span>Приоритет</span><select value={editor.priority} onChange={(event) => setEditor({ ...editor, priority: event.target.value as TaskPriority })}><option>Обычный</option><option>Важный</option></select></label>
                <label className="form-field"><span>Заметка или ссылка <small>необязательно</small></span><textarea rows={3} maxLength={500} value={editor.notes} onChange={(event) => setEditor({ ...editor, notes: event.target.value })} placeholder="Материалы, ссылка на конспект…" /></label>
                <label className="checkbox-field"><input type="checkbox" checked={editor.isCompleted} onChange={(event) => setEditor({ ...editor, isCompleted: event.target.checked })} />Задача выполнена</label>
              </>
            )}

            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setEditor(null)}>Отмена</button><button type="submit" className="save-button"><Check size={16} />Сохранить</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
