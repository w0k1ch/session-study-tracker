import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  initialSubjects,
  STORAGE_KEY,
  validateSubjects,
  type Subject,
  type Task,
  type Topic,
} from "../data/studyData";

type NewSubject = Omit<Subject, "id">;
type NewTopic = Omit<Topic, "id">;
type NewTask = Omit<Task, "id">;

type StudyDataContextValue = {
  subjects: Subject[];
  storageError: string | null;
  createSubject: (subject: NewSubject) => string;
  updateSubject: (id: string, changes: Partial<NewSubject>) => void;
  deleteSubject: (id: string) => void;
  createTopic: (subjectId: string, topic: NewTopic) => void;
  updateTopic: (subjectId: string, topicId: string, changes: Partial<NewTopic>) => void;
  deleteTopic: (subjectId: string, topicId: string) => void;
  createTask: (subjectId: string, topicId: string, task: NewTask) => void;
  updateTask: (subjectId: string, topicId: string, taskId: string, changes: Partial<NewTask>) => void;
  deleteTask: (subjectId: string, topicId: string, taskId: string) => void;
  importData: (subjects: Subject[]) => void;
};

type LoadedState = {
  subjects: Subject[];
  error: string | null;
};

const StudyDataContext = createContext<StudyDataContextValue | null>(null);

function loadInitialState(): LoadedState {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return {
      subjects: saved ? validateSubjects(JSON.parse(saved)) : initialSubjects,
      error: null,
    };
  } catch (error) {
    return {
      subjects: initialSubjects,
      error: `Не удалось загрузить сохранённые данные: ${error instanceof Error ? error.message : "неизвестная ошибка"}`,
    };
  }
}

function createId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function StudyDataProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(loadInitialState);
  const [subjects, setSubjects] = useState(loaded.subjects);
  const [storageError, setStorageError] = useState(loaded.error);
  const lastSavedValue = useRef(JSON.stringify(loaded.subjects));

  useEffect(() => {
    const serialized = JSON.stringify(subjects);
    if (serialized === lastSavedValue.current) return;

    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
      lastSavedValue.current = serialized;
      setStorageError(null);
    } catch (error) {
      setStorageError(`Не удалось сохранить данные: ${error instanceof Error ? error.message : "неизвестная ошибка"}`);
    }
  }, [subjects]);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return;
      try {
        setSubjects(validateSubjects(JSON.parse(event.newValue)));
        setStorageError(null);
      } catch (error) {
        setStorageError(`Не удалось синхронизировать данные из другой вкладки: ${error instanceof Error ? error.message : "неизвестная ошибка"}`);
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const updateSubjects = useCallback((update: (current: Subject[]) => Subject[]) => {
    setSubjects((current) => update(current));
  }, []);

  const value: StudyDataContextValue = {
    subjects,
    storageError,
    createSubject: (subject) => {
      const id = createId();
      updateSubjects((current) => [...current, { ...subject, id }]);
      return id;
    },
    updateSubject: (id, changes) =>
      updateSubjects((current) => current.map((subject) => subject.id === id ? { ...subject, ...changes } : subject)),
    deleteSubject: (id) => updateSubjects((current) => current.filter((subject) => subject.id !== id)),
    createTopic: (subjectId, topic) =>
      updateSubjects((current) => current.map((subject) =>
        subject.id === subjectId ? { ...subject, topics: [...subject.topics, { ...topic, id: createId() }] } : subject,
      )),
    updateTopic: (subjectId, topicId, changes) =>
      updateSubjects((current) => current.map((subject) => subject.id !== subjectId ? subject : {
        ...subject,
        topics: subject.topics.map((topic) => topic.id === topicId ? { ...topic, ...changes } : topic),
      })),
    deleteTopic: (subjectId, topicId) =>
      updateSubjects((current) => current.map((subject) => subject.id !== subjectId ? subject : {
        ...subject,
        topics: subject.topics.filter((topic) => topic.id !== topicId),
      })),
    createTask: (subjectId, topicId, task) =>
      updateSubjects((current) => current.map((subject) => subject.id !== subjectId ? subject : {
        ...subject,
        topics: subject.topics.map((topic) => topic.id === topicId
          ? { ...topic, tasks: [...topic.tasks, { ...task, id: createId() }] }
          : topic),
      })),
    updateTask: (subjectId, topicId, taskId, changes) =>
      updateSubjects((current) => current.map((subject) => subject.id !== subjectId ? subject : {
        ...subject,
        topics: subject.topics.map((topic) => topic.id !== topicId ? topic : {
          ...topic,
          tasks: topic.tasks.map((task) => task.id === taskId ? { ...task, ...changes } : task),
        }),
      })),
    deleteTask: (subjectId, topicId, taskId) =>
      updateSubjects((current) => current.map((subject) => subject.id !== subjectId ? subject : {
        ...subject,
        topics: subject.topics.map((topic) => topic.id === topicId
          ? { ...topic, tasks: topic.tasks.filter((task) => task.id !== taskId) }
          : topic),
      })),
    importData: (nextSubjects) => {
      const imported = validateSubjects(nextSubjects);
      lastSavedValue.current = "";
      setSubjects(imported);
    },
  };

  return <StudyDataContext.Provider value={value}>{children}</StudyDataContext.Provider>;
}

export function useStudyData(): StudyDataContextValue {
  const context = useContext(StudyDataContext);
  if (!context) throw new Error("useStudyData должен использоваться внутри StudyDataProvider.");
  return context;
}

export type { NewSubject, NewTask, NewTopic };
