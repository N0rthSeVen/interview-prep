"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QuestionForm, {
  type QuestionFieldErrors,
  type QuestionTypeValue,
} from "@/components/question-form";

type Attempt = {
  id: string;
  questionId: string;
  score: number;
  notes: string;
  createdAt: string;
};

type QuestionStats = {
  attemptCount: number;
  avgScore: number | null;
  latestScore: number | null;
};

type Question = {
  id: string;
  text: string;
  type: QuestionTypeValue;
  createdAt: string;
  attempts: Attempt[];
  stats: QuestionStats;
};

type RoleData = {
  id: string;
  company: string;
  title: string;
  createdAt: string;
  questions: Question[];
};

type Banner = { type: "success" | "error"; text: string } | null;

const typeBadgeClasses: Record<QuestionTypeValue, string> = {
  BEHAVIORAL:
    "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
  TECHNICAL:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
};

export default function RoleDetail({ roleId }: { roleId: string }) {
  const [role, setRole] = useState<RoleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    fetch(`/api/roles/${roleId}`)
      .then(async (res) => {
        if (res.status === 404) {
          setNotFound(true);
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: RoleData | null) => {
        if (data) {
          setRole(data);
          setLoadError(false);
        }
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [roleId, reloadKey]);

  async function handleAddQuestion(
    text: string,
    type: QuestionTypeValue
  ): Promise<QuestionFieldErrors | null> {
    const res = await fetch(`/api/roles/${roleId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, type }),
    });
    const data = await res.json();
    if (res.status === 201) {
      setRole((prev) =>
        prev ? { ...prev, questions: [...prev.questions, data] } : prev
      );
      setBanner({ type: "success", text: "Question added" });
      return null;
    }
    return (data.fieldErrors as QuestionFieldErrors) ?? null;
  }

  async function handleUpdateQuestion(
    id: string,
    text: string,
    type: QuestionTypeValue
  ): Promise<QuestionFieldErrors | null> {
    const res = await fetch(`/api/questions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, type }),
    });
    const data = await res.json();
    if (res.status === 200) {
      setRole((prev) =>
        prev
          ? {
              ...prev,
              questions: prev.questions.map((q) =>
                q.id === id ? { ...q, ...data, stats: q.stats } : q
              ),
            }
          : prev
      );
      setBanner({ type: "success", text: "Question updated" });
      setEditingId(null);
      return null;
    }
    return (data.fieldErrors as QuestionFieldErrors) ?? null;
  }

  async function handleDeleteQuestion(id: string) {
    if (!window.confirm("Delete this question and its attempts?")) return;
    const res = await fetch(`/api/questions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRole((prev) =>
        prev
          ? { ...prev, questions: prev.questions.filter((q) => q.id !== id) }
          : prev
      );
      setBanner({ type: "success", text: "Question deleted" });
    } else {
      setBanner({ type: "error", text: "Could not delete the question" });
    }
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 text-center">
        <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
          Role not found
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
      <Link
        href="/"
        className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        &larr; All roles
      </Link>

      {loading ? (
        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          Loading role...
        </p>
      ) : loadError || !role ? (
        <div className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
          Something went wrong loading this role.{" "}
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {role.company}
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {role.title}
          </p>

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
              Add a question
            </h2>
            <QuestionForm
              submitLabel="Add question"
              pendingLabel="Adding..."
              onSubmit={handleAddQuestion}
            />
          </section>

          <h2 className="mt-8 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Questions ({role.questions.length})
          </h2>

          {role.questions.length === 0 ? (
            <div className="mt-3 rounded-lg border border-dashed border-zinc-300 px-4 py-12 text-center dark:border-zinc-700">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                No questions yet
              </p>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Add behavioral or technical questions above to build your
                practice bank.
              </p>
            </div>
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {role.questions.map((q) => (
                <li
                  key={q.id}
                  className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {editingId === q.id ? (
                    <div className="flex flex-col gap-3">
                      <QuestionForm
                        initialText={q.text}
                        initialType={q.type}
                        submitLabel="Save"
                        pendingLabel="Saving..."
                        onSubmit={(text, type) =>
                          handleUpdateQuestion(q.id, text, type)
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
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-4">
                        <Link
                          href={`/questions/${q.id}`}
                          className="font-medium text-zinc-900 hover:text-indigo-600 dark:text-zinc-50 dark:hover:text-indigo-400"
                        >
                          {q.text}
                        </Link>
                        <div className="flex shrink-0 gap-2">
                          <button
                            onClick={() => setEditingId(q.id)}
                            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 font-medium ${typeBadgeClasses[q.type]}`}
                        >
                          {q.type}
                        </span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {q.stats.attemptCount}{" "}
                          {q.stats.attemptCount === 1
                            ? "attempt"
                            : "attempts"}
                        </span>
                        {q.stats.avgScore !== null && (
                          <span className="text-zinc-500 dark:text-zinc-400">
                            &middot; avg {q.stats.avgScore.toFixed(1)}
                          </span>
                        )}
                        {q.stats.latestScore !== null && (
                          <span className="text-zinc-500 dark:text-zinc-400">
                            &middot; latest {q.stats.latestScore}/5
                          </span>
                        )}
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
