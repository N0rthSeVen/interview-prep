"use client";

import { useState } from "react";

export type QuestionTypeValue = "BEHAVIORAL" | "TECHNICAL";

export type QuestionFieldErrors = { text?: string; type?: string };

type QuestionFormProps = {
  initialText?: string;
  initialType?: QuestionTypeValue;
  submitLabel: string;
  pendingLabel: string;
  onSubmit: (
    text: string,
    type: QuestionTypeValue
  ) => Promise<QuestionFieldErrors | null>;
};

const inputClasses =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-indigo-900";

export default function QuestionForm({
  initialText = "",
  initialType = "BEHAVIORAL",
  submitLabel,
  pendingLabel,
  onSubmit,
}: QuestionFormProps) {
  const [text, setText] = useState(initialText);
  const [type, setType] = useState<QuestionTypeValue>(initialType);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<QuestionFieldErrors>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFieldErrors({});
    const errors = await onSubmit(text, type);
    setPending(false);
    if (errors) {
      setFieldErrors(errors);
    } else {
      setText("");
      setType(initialType);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div>
        <textarea
          rows={2}
          placeholder="Question prompt (e.g. Tell me about a time you missed a deadline)"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={inputClasses}
          aria-label="Question text"
        />
        {fieldErrors.text && (
          <p className="mt-1 text-xs text-red-600 dark:text-red-400">
            {fieldErrors.text}
          </p>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as QuestionTypeValue)}
            className={inputClasses}
            aria-label="Question type"
          >
            <option value="BEHAVIORAL">Behavioral</option>
            <option value="TECHNICAL">Technical</option>
          </select>
          {fieldErrors.type && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.type}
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
