"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RoleForm, { type FieldErrors } from "@/components/role-form";

type Role = {
  id: string;
  company: string;
  title: string;
  createdAt: string;
  _count: { questions: number };
};

type Banner = { type: "success" | "error"; text: string } | null;

export default function Home() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [banner, setBanner] = useState<Banner>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    fetch("/api/roles")
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Role[]) => {
        setRoles(data);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  async function handleCreate(company: string, title: string) {
    const res = await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, title }),
    });
    const data = await res.json();
    if (res.status === 201) {
      setRoles((prev) => [data, ...prev]);
      setBanner({ type: "success", text: `Added ${data.company} — ${data.title}` });
      return null;
    }
    return (data.fieldErrors as FieldErrors) ?? null;
  }

  async function handleUpdate(id: string, company: string, title: string) {
    const res = await fetch(`/api/roles/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, title }),
    });
    const data = await res.json();
    if (res.status === 200) {
      setRoles((prev) => prev.map((r) => (r.id === id ? data : r)));
      setBanner({ type: "success", text: "Role updated" });
      setEditingId(null);
      return null;
    }
    return (data.fieldErrors as FieldErrors) ?? null;
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this role and all of its questions?")) return;
    const res = await fetch(`/api/roles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setRoles((prev) => prev.filter((r) => r.id !== id));
      setBanner({ type: "success", text: "Role deleted" });
    } else {
      setBanner({ type: "error", text: "Could not delete the role" });
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
        My target roles
      </h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Track the companies and job titles you are interviewing for.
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
          Add a role
        </h2>
        <RoleForm
          submitLabel="Add role"
          pendingLabel="Adding..."
          onSubmit={handleCreate}
        />
      </section>

      {loading ? (
        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          Loading roles...
        </p>
      ) : loadError ? (
        <div className="mt-6 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-300">
          Something went wrong loading roles.{" "}
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      ) : roles.length === 0 ? (
        <div className="mt-6 rounded-lg border border-dashed border-zinc-300 px-4 py-12 text-center dark:border-zinc-700">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No roles yet
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Add your first target role above to start building your question
            bank.
          </p>
        </div>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {roles.map((role) => (
            <li
              key={role.id}
              className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            >
              {editingId === role.id ? (
                <div className="flex flex-col gap-3">
                  <RoleForm
                    initialCompany={role.company}
                    initialTitle={role.title}
                    submitLabel="Save"
                    pendingLabel="Saving..."
                    onSubmit={(company, title) =>
                      handleUpdate(role.id, company, title)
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
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <Link
                      href={`/roles/${role.id}`}
                      className="font-medium text-zinc-900 hover:text-indigo-600 dark:text-zinc-50 dark:hover:text-indigo-400"
                    >
                      {role.company}
                    </Link>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {role.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-500">
                      {role._count.questions}{" "}
                      {role._count.questions === 1 ? "question" : "questions"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => setEditingId(role.id)}
                      className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(role.id)}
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
    </main>
  );
}
