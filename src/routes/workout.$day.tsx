import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";

import {
  createExerciseId,
  deleteExercise,
  getExercisesForDay,
  saveExercise,
  WORKOUT_DAYS,
  type WorkoutDayId,
  type WorkoutExercise,
} from "@/lib/workouts";

export const Route = createFileRoute("/workout/$day")({
  head: () => ({
    meta: [
      { title: "WORKOUT-GUIDE — Your workout" },
      { name: "description", content: "Build and save your workout for the day." },
      { property: "og:title", content: "WORKOUT-GUIDE — Your workout" },
      { property: "og:description", content: "Build and save your workout for the day." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkoutDayPage,
});

interface ExerciseValues {
  name: string;
  photo: Blob | null;
  sets: number;
  reps: number;
  notes: string;
}

function WorkoutDayPage() {
  const { day: dayParam } = Route.useParams();
  const day = WORKOUT_DAYS.find((item) => item.id === dayParam);
  const dayId = day?.id;
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [loadedDayId, setLoadedDayId] = useState<WorkoutDayId | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    if (!dayId) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    getExercisesForDay(dayId)
      .then((savedExercises) => {
        if (active) {
          setExercises(savedExercises);
          setLoadedDayId(dayId);
          setStorageError(null);
        }
      })
      .catch(() => {
        if (active) setStorageError("Saved workouts could not be loaded from this browser.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dayId]);

  if (!day) {
    return (
      <main className="fitness-site workout-page">
        <header className="site-header">
          <Link className="wordmark" to="/">
            WORKOUT-GUIDE
          </Link>
          <Link className="back-link" to="/">
            ← Back to week
          </Link>
        </header>
        <section className="day-intro-panel">
          <p className="eyebrow">Workout not found</p>
          <h1>That day isn’t in your week.</h1>
          <Link className="primary-link" to="/">
            Back to your workouts
          </Link>
        </section>
      </main>
    );
  }

  const currentDayId = day.id;
  const visibleExercises = loadedDayId === currentDayId ? exercises : [];
  const editingExercise = editingId
    ? (visibleExercises.find((exercise) => exercise.id === editingId) ?? null)
    : null;
  const showEditor = isAdding || editingId !== null;

  async function handleSave(values: ExerciseValues) {
    const existing = editingId
      ? visibleExercises.find((exercise) => exercise.id === editingId)
      : undefined;
    const exercise: WorkoutExercise = {
      ...values,
      id: existing?.id ?? createExerciseId(),
      dayId: currentDayId,
      createdAt: existing?.createdAt ?? Date.now(),
    };

    setIsSaving(true);
    setStorageError(null);
    try {
      await saveExercise(exercise);
      setExercises((current) =>
        [...current.filter((item) => item.id !== exercise.id), exercise].sort(
          (first, second) => first.createdAt - second.createdAt,
        ),
      );
      setIsAdding(false);
      setEditingId(null);
    } catch {
      setStorageError(
        "This exercise could not be saved. Check your browser’s available storage and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(exercise: WorkoutExercise) {
    setStorageError(null);
    try {
      await deleteExercise(exercise.id);
      setExercises((current) => current.filter((item) => item.id !== exercise.id));
    } catch {
      setStorageError("This exercise could not be deleted. Please try again.");
    }
  }

  return (
    <main className="fitness-site workout-page">
      <header className="site-header">
        <Link className="wordmark" to="/">
          WORKOUT-GUIDE
        </Link>
        <Link className="back-link" to="/">
          ← Back to week
        </Link>
      </header>

      <section className="day-intro-panel" aria-labelledby="day-title">
        <div>
          <p className="eyebrow">
            <span /> Your workout day
          </p>
          <h1 id="day-title">{day.name}</h1>
          <p>{day.focus}</p>
        </div>
        <div className="day-glow" aria-hidden="true">
          ✧
        </div>
      </section>

      <section className="exercise-section" aria-labelledby="exercise-heading">
        <div className="exercise-section-heading">
          <div>
            <p className="eyebrow section-eyebrow">Make it yours</p>
            <h2 id="exercise-heading">Your exercises</h2>
          </div>
          {!showEditor && (
            <button className="add-exercise-button" type="button" onClick={() => setIsAdding(true)}>
              <span aria-hidden="true">＋</span> Add Exercise
            </button>
          )}
        </div>

        {storageError && (
          <p className="storage-message" role="alert">
            {storageError}
          </p>
        )}
        {showEditor && (
          <ExerciseEditor
            key={editingExercise?.id ?? (isAdding ? "new" : "closed")}
            dayId={day.id}
            initial={editingExercise}
            isSaving={isSaving}
            onSave={handleSave}
            onCancel={() => {
              setIsAdding(false);
              setEditingId(null);
            }}
          />
        )}

        {storageError && loadedDayId !== day.id ? null : isLoading || loadedDayId !== day.id ? (
          <p className="empty-workout" role="status">
            Loading your saved exercises…
          </p>
        ) : visibleExercises.length === 0 ? (
          <div className="empty-workout">
            <span aria-hidden="true">✧</span>
            <h3>No exercises yet</h3>
            <p>Add your first exercise for {day.name}.</p>
          </div>
        ) : (
          <div className="exercise-list">
            {visibleExercises.map((exercise) => (
              <article className="exercise-card" key={exercise.id}>
                <ExercisePhoto photo={exercise.photo} name={exercise.name} />
                <div className="exercise-details">
                  <div className="exercise-title-row">
                    <div>
                      <p className="exercise-kicker">{day.name}</p>
                      <h3>{exercise.name}</h3>
                    </div>
                    <p className="exercise-volume">
                      <strong>{exercise.sets}</strong> sets <span>×</span>{" "}
                      <strong>{exercise.reps}</strong> reps
                    </p>
                  </div>
                  {exercise.notes && <p className="exercise-notes">{exercise.notes}</p>}
                  <div className="exercise-actions">
                    <button
                      type="button"
                      onClick={() => {
                        setIsAdding(false);
                        setEditingId(exercise.id);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="delete-action"
                      type="button"
                      onClick={() => void handleDelete(exercise)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="site-footer">
        <Link className="wordmark footer-wordmark" to="/">
          WORKOUT-GUIDE
        </Link>
        <p>DEVELOPED BY SAMAKSH</p>
        <span>Saved in this browser</span>
      </footer>
    </main>
  );
}

function ExercisePhoto({ photo, name }: { photo: Blob | null; name: string }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  return photoUrl ? (
    <img className="exercise-photo" src={photoUrl} alt={`${name} machine`} />
  ) : (
    <div className="exercise-photo photo-empty" aria-label="No machine photo added">
      <span aria-hidden="true">✧</span>
      <small>No photo</small>
    </div>
  );
}

function ExerciseEditor({
  dayId,
  initial,
  isSaving,
  onSave,
  onCancel,
}: {
  dayId: WorkoutDayId;
  initial: WorkoutExercise | null;
  isSaving: boolean;
  onSave: (values: ExerciseValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [photo, setPhoto] = useState<Blob | null>(initial?.photo ?? null);
  const [sets, setSets] = useState(String(initial?.sets ?? ""));
  const [reps, setReps] = useState(String(initial?.reps ?? ""));
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (file) setPhoto(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSave({
      name: name.trim(),
      photo,
      sets: Number(sets),
      reps: Number(reps),
      notes: notes.trim(),
    });
  }

  return (
    <form className="exercise-editor" onSubmit={submit}>
      <div className="editor-heading">
        <div>
          <p className="eyebrow section-eyebrow">
            {initial ? "Update your session" : "Build your session"}
          </p>
          <h3>{initial ? "Edit exercise" : "New exercise"}</h3>
        </div>
        <span className="editor-day">
          {WORKOUT_DAYS.find((day) => day.id === dayId)?.shortName}
        </span>
      </div>

      <label className="form-field">
        Exercise name
        <input
          autoFocus
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          placeholder="e.g. Leg press"
        />
      </label>

      <div className="editor-number-row">
        <label className="form-field">
          Sets
          <input
            required
            type="number"
            min="1"
            max="99"
            step="1"
            value={sets}
            onChange={(event) => setSets(event.currentTarget.value)}
            placeholder="3"
          />
        </label>
        <label className="form-field">
          Reps
          <input
            required
            type="number"
            min="1"
            max="999"
            step="1"
            value={reps}
            onChange={(event) => setReps(event.currentTarget.value)}
            placeholder="10"
          />
        </label>
      </div>

      <label className="form-field">
        Machine photo <span className="optional-label">optional</span>
        <input type="file" accept="image/*" capture="environment" onChange={choosePhoto} />
      </label>
      {photoUrl && (
        <div className="photo-preview-row">
          <img src={photoUrl} alt="Machine photo preview" />
          <button type="button" className="text-action" onClick={() => setPhoto(null)}>
            Remove photo
          </button>
        </div>
      )}

      <label className="form-field">
        Notes <span className="optional-label">optional</span>
        <textarea
          maxLength={1000}
          rows={3}
          value={notes}
          onChange={(event) => setNotes(event.currentTarget.value)}
          placeholder="Any form cues or reminders…"
        />
      </label>

      <div className="editor-actions">
        <button className="add-exercise-button" type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : initial ? "Save changes" : "Save exercise"}
        </button>
        <button className="cancel-button" type="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
      </div>
    </form>
  );
}
