export type ExamType = "Экзамен" | "Зачет" | "Курсовая";
export type TaskPriority = "Обычный" | "Важный";

export type Task = {
  id: string;
  title: string;
  isCompleted: boolean;
  priority: TaskPriority;
  notes: string;
};

export type Topic = {
  id: string;
  title: string;
  tasks: Task[];
};

export type Subject = {
  id: string;
  title: string;
  examType: ExamType;
  examDate?: string;
  coverGradient: string;
  topics: Topic[];
};

export const STORAGE_KEY = "session-study-tracker";
export const BACKUP_VERSION = 1;

export const initialSubjects: Subject[] = [];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isExamType(value: unknown): value is ExamType {
  return value === "Экзамен" || value === "Зачет" || value === "Курсовая";
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return value === "Обычный" || value === "Важный";
}

function isText(value: unknown): value is string {
  return typeof value === "string";
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isCoverGradient(value: unknown): value is string {
  return isText(value) && (
    /^#[\da-f]{3,8}$/i.test(value) ||
    /^(?:linear|radial)-gradient\([a-z\d\s.,%#()/-]+\)$/i.test(value)
  );
}

export function validateSubjects(value: unknown): Subject[] {
  if (!Array.isArray(value)) {
    throw new Error("В резервной копии ожидался список предметов.");
  }

  const ids = new Set<string>();
  const readId = (item: Record<string, unknown>) => {
    if (!isText(item.id) || !item.id.trim() || ids.has(item.id)) {
      throw new Error("В данных есть пустые или повторяющиеся идентификаторы.");
    }
    ids.add(item.id);
    return item.id;
  };

  return value.map((rawSubject) => {
    if (!isRecord(rawSubject)) throw new Error("Не удалось прочитать предмет.");
    const id = readId(rawSubject);
    if (
      !isText(rawSubject.title) ||
      !rawSubject.title.trim() ||
      !isExamType(rawSubject.examType) ||
      (rawSubject.examDate !== undefined && (!isText(rawSubject.examDate) || !isValidDate(rawSubject.examDate))) ||
      !isCoverGradient(rawSubject.coverGradient) ||
      !Array.isArray(rawSubject.topics)
    ) {
      throw new Error(`У предмета «${String(rawSubject.title ?? id)}» некорректные данные.`);
    }

    const title = rawSubject.title;
    const examType = rawSubject.examType;
    const examDate = rawSubject.examDate;
    const coverGradient = rawSubject.coverGradient;
    const topics = rawSubject.topics.map((rawTopic) => {
      if (!isRecord(rawTopic) || !isText(rawTopic.title) || !rawTopic.title.trim() || !Array.isArray(rawTopic.tasks)) {
        throw new Error(`У предмета «${title}» найдена некорректная подтема.`);
      }

      const topicId = readId(rawTopic);
      const topicTitle = rawTopic.title;
      const tasks = rawTopic.tasks.map((rawTask) => {
        if (
          !isRecord(rawTask) ||
          !isText(rawTask.title) ||
          !rawTask.title.trim() ||
          typeof rawTask.isCompleted !== "boolean" ||
          !isTaskPriority(rawTask.priority) ||
          !isText(rawTask.notes)
        ) {
          throw new Error(`В подтеме «${topicTitle}» найдена некорректная задача.`);
        }

        return {
          id: readId(rawTask),
          title: rawTask.title,
          isCompleted: rawTask.isCompleted,
          priority: rawTask.priority,
          notes: rawTask.notes,
        };
      });

      return { id: topicId, title: topicTitle, tasks };
    });

    return {
      id,
      title,
      examType,
      ...(examDate ? { examDate } : {}),
      coverGradient,
      topics,
    };
  });
}

export function parseBackup(json: string): Subject[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error("Файл не является корректным JSON.");
  }

  const subjects =
    isRecord(parsed) && parsed.version === BACKUP_VERSION
      ? parsed.subjects
      : Array.isArray(parsed)
        ? parsed
        : undefined;

  if (subjects === undefined) {
    throw new Error("Версия резервной копии не поддерживается.");
  }

  return validateSubjects(subjects);
}
