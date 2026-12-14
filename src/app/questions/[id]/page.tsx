import { Suspense } from "react";
import QuestionDetail from "@/components/question-detail";

function Fallback() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Loading question...
      </p>
    </main>
  );
}

export default function QuestionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Fallback />}>
      {params.then(({ id }) => (
        <QuestionDetail questionId={id} />
      ))}
    </Suspense>
  );
}
