"use client";

import { useState } from "react";

export type AttemptFieldErrors = { score?: string; notes?: string };

type AttemptFormProps = {
  initialNotes?: string;
  initialScore?: number;
  submitLabel: string;
  pendingLabel: string;
  onSubmit: (
    notes: string,
    score: number
  ) => Promise<AttemptFieldErrors | null>;
};

const inputClasses =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-indigo-900";

export default function AttemptForm({
  initialNotes = "",
  initialScore = 3,
  submitLabel,
  pendingLabel,
  onSubmit,
}: AttemptFormProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [score, setScore] = useState(initialScore);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AttemptFieldErrors>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFieldErrors({});
    const errors = await onSubmit(notes, score);
    setPending(false);
    if (errors) {
      setFieldErrors(errors);
    } else {
      setNotes("");
      setScore(initialScore);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <textarea
          rows={3}
          placeholder="How did it go? What would you improve next time?"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className={inputClasses}
          aria-label="Attempt notes"
        />
        {fieldErrors.notes && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {fieldErrors.notes}
          </p>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <select
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className={inputClasses}
            aria-label="Self score"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {fieldErrors.score && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.score}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
        >
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
