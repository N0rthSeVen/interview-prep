"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AttemptForm, {
  type AttemptFieldErrors,
} from "@/components/attempt-form";

type Attempt = {
  id: string;
  questionId: string;
  score: number;
  notes: string;
  createdAt: string;
};

type QuestionData = {
  id: string;
  text: string;
  type: "BEHAVIORAL" | "TECHNICAL";
  createdAt: string;
  role: { id: string; company: string; title: string };
  attempts: Attempt[];
};

type Banner = { type: "success" | "error"; text: string } | null;

function scoreBadgeClasses(score: number) {
  if (score >= 4)
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
  if (score === 3)
    return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
  return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300";
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function QuestionDetail({
  questionId,
}: {
  questionId: string;
}) {
  const [question, setQuestion] = useState<QuestionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    fetch(`/api/questions/${questionId}`)
      .then(async (res) => {
        if (res.status === 404) {
          setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: QuestionData | null) => {
        if (data) {
          setQuestion(data);
          setLoadError(false);
        }
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [questionId, reloadKey]);

  async function handleLogAttempt(
    notes: string,
    score: number
  ): Promise<AttemptFieldErrors | null> {
    const res = await fetch(`/api/questions/${questionId}/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, score }),
    });
    const data = await res.json();
    if (res.status === 201) {
      setQuestion((prev) =>
        prev ? { ...prev, attempts: [data, ...prev.attempts] } : prev
      );
      setBanner({ type: "success", text: "Attempt logged" });
      return null;
    }
    return (data.fieldErrors as AttemptFieldErrors) ?? null;
  }

  async function handleUpdateAttempt(
    id: string,
    notes: string,
    score: number
  ): Promise<AttemptFieldErrors | null> {
    const res = await fetch(`/api/attempts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes, score }),
    });
    const data = await res.json();
    if (res.status === 200) {
      setQuestion((prev) =>
        prev
          ? {
              ...prev,
              attempts: prev.attempts.map((a) => (a.id === id ? data : a)),
            }
          : prev
      );
      setBanner({ type: "success", text: "Attempt updated" });
      setEditingId(null);
      return null;
    }
    return (data.fieldErrors as AttemptFieldErrors) ?? null;
  }

  async function handleDeleteAttempt(id: string) {
    if (!window.confirm("Delete this attempt?")) return;
    const res = await fetch(`/api/attempts/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQuestion((prev) =>
        prev
          ? { ...prev, attempts: prev.attempts.filter((a) => a.id !== id) }
          : prev
      );
      setBanner({ type: "success", text: "Attempt deleted" });
    } else {
      setBanner({ type: "error", text: "Could not delete the attempt" });
    }
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
        <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
          Question not found
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          It may have been deleted.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          Back to all roles
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      {loading ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Loading question...
        </p>
      ) : loadError || !question ? (
        <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
          Something went wrong loading this question.{" "}
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <Link
            href={`/roles/${question.role.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
          >
            &larr; {question.role.company} &mdash; {question.role.title}
          </Link>

          <h1 className="mt-3 text-xl font-semibold leading-relaxed tracking-tight text-zinc-900 dark:text-zinc-50">
            {question.text}
          </h1>
          <span
            className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              question.type === "BEHAVIORAL"
                ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
            }`}
          >
            {question.type}
          </span>

          {banner && (
            <div
              role="status"
              className={`mt-4 rounded-md px-4 py-2 text-sm ${
                banner.type === "success"
                  ? "bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300"
                  : "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-300"
              }`}
            >
              {banner.text}
            </div>
          )}

          <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-3 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Log an attempt
            </h2>
            <AttemptForm
              submitLabel="Log attempt"
              pendingLabel="Logging..."
              onSubmit={handleLogAttempt}
            />
          </section>

          <h2 className="mt-8 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Attempt history ({question.attempts.length})
          </h2>

          {question.attempts.length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed border-zinc-300 px-4 py-12 text-center dark:border-zinc-700">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No attempts yet
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Practice your answer out loud, then log how it went above.
              </p>
            </div>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {question.attempts.map((a) => (
                <li
                  key={a.id}
                  className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {editingId === a.id ? (
                    <div className="flex flex-col gap-3">
                      <AttemptForm
                        initialNotes={a.notes}
                        initialScore={a.score}
                        submitLabel="Save"
                        pendingLabel="Saving..."
                        onSubmit={(notes, score) =>
                          handleUpdateAttempt(a.id, notes, score)
                        }
                      />
                      <button
                        onClick={() => setEditingId(null)}
                        className="self-start text-sm text-zinc-500 underline hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                          {a.notes || (
                            <span className="text-zinc-400 dark:text-zinc-600">
                              No notes
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                          {formatDate(a.createdAt)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${scoreBadgeClasses(a.score)}`}
                        >
                          {a.score}/5
                        </span>
                        <button
                          onClick={() => setEditingId(a.id)}
                          className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAttempt(a.id)}
                          className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
