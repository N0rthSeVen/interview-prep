"use client";

import { useState } from "react";

export type FieldErrors = { company?: string; title?: string };

type RoleFormProps = {
  initialCompany?: string;
  initialTitle?: string;
  submitLabel: string;
  pendingLabel: string;
  onSubmit: (
    company: string,
    title: string
  ) => Promise<FieldErrors | null>;
};

const inputClasses =
  "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:ring-indigo-900";

export default function RoleForm({
  initialCompany = "",
  initialTitle = "",
  submitLabel,
  pendingLabel,
  onSubmit,
}: RoleFormProps) {
  const [company, setCompany] = useState(initialCompany);
  const [title, setTitle] = useState(initialTitle);
  const [pending, setPending] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFieldErrors({});
    const errors = await onSubmit(company, title);
    setPending(false);
    if (errors) {
      setFieldErrors(errors);
    } else {
      setCompany("");
      setTitle("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Company (e.g. Stripe)"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClasses}
            aria-label="Company"
          />
          {fieldErrors.company && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.company}
            </p>
          )}
        </div>
        <div className="flex-1">
          <input
            type="text"
            placeholder="Job title (e.g. Frontend Engineer)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClasses}
            aria-label="Job title"
          />
          {fieldErrors.title && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.title}
            </p>
          )}
        </div>
      </div>
      <div>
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
