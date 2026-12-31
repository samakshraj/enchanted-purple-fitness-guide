export const WORKOUT_DAYS = [
  { id: "mon", name: "Monday", shortName: "MON", focus: "Legs & Shoulders", tone: "" },
  {
    id: "tue",
    name: "Tuesday",
    shortName: "TUE",
    focus: "Back & Triceps",
    tone: "journey-card-deep",
  },
  {
    id: "wed",
    name: "Wednesday",
    shortName: "WED",
    focus: "Chest & Biceps",
    tone: "journey-card-mid",
  },
  {
    id: "thu",
    name: "Thursday",
    shortName: "THU",
    focus: "Legs & Shoulders",
    tone: "journey-card-mid",
  },
  { id: "fri", name: "Friday", shortName: "FRI", focus: "Back & Triceps", tone: "" },
  {
    id: "sat",
    name: "Saturday",
    shortName: "SAT",
    focus: "Chest & Biceps",
    tone: "journey-card-deep",
  },
] as const;

export type WorkoutDayId = (typeof WORKOUT_DAYS)[number]["id"];

export interface WorkoutExercise {
  id: string;
  dayId: WorkoutDayId;
  name: string;
  photo: Blob | null;
  sets: number;
  reps: number;
  notes: string;
  createdAt: number;
}

// getRandomValues also works on local-network HTTP pages where randomUUID may be unavailable.
export function createExerciseId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const DATABASE_NAME = "workout-guide";
const DATABASE_VERSION = 1;
const EXERCISE_STORE = "exercises";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(EXERCISE_STORE)) {
        const store = database.createObjectStore(EXERCISE_STORE, { keyPath: "id" });
        store.createIndex("by-day", "dayId", { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open workout storage."));
    request.onblocked = () => reject(new Error("Workout storage is busy in another tab."));
  });
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Workout storage request failed."));
  });
}

function transactionResult(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () =>
      reject(transaction.error ?? new Error("Workout storage transaction failed."));
    transaction.onabort = () =>
      reject(transaction.error ?? new Error("Workout storage transaction was canceled."));
  });
}

export async function getExercisesForDay(dayId: WorkoutDayId): Promise<WorkoutExercise[]> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(EXERCISE_STORE, "readonly");
    const completed = transactionResult(transaction);
    const request = transaction.objectStore(EXERCISE_STORE).index("by-day").getAll(dayId);
    const [exercises] = await Promise.all([requestResult(request), completed]);
    return exercises.sort((first, second) => first.createdAt - second.createdAt);
  } finally {
    database.close();
  }
}

export async function saveExercise(exercise: WorkoutExercise): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(EXERCISE_STORE, "readwrite");
    const completed = transactionResult(transaction);
    transaction.objectStore(EXERCISE_STORE).put(exercise);
    await completed;
  } finally {
    database.close();
  }
}

export async function deleteExercise(id: string): Promise<void> {
  const database = await openDatabase();
  try {
    const transaction = database.transaction(EXERCISE_STORE, "readwrite");
    const completed = transactionResult(transaction);
    transaction.objectStore(EXERCISE_STORE).delete(id);
    await completed;
  } finally {
    database.close();
  }
}
