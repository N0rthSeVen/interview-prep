import { Suspense } from "react";
import RoleDetail from "@/components/role-detail";

function Fallback() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading role...</p>
    </main>
  );
}

export default function RolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      {params.then(({ id }) => (
        <RoleDetail roleId={id} />
      ))}
    </Suspense>
  );
}
