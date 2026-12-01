"use client";
import { useTodayQueues } from "@/hooks/useTodayQueues";

export default function DisplayPage() {
  const { serving, waiting, loading } = useTodayQueues();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ink p-6 text-center text-white">
      <p className="text-3xl text-white/70 md:text-5xl">เชิญคิวหมายเลข</p>
      <p className="my-4 text-[28vw] font-extrabold leading-none md:text-[22vw]">
        {loading ? "..." : serving ? serving.number : "-"}
      </p>
      {serving && <p className="text-2xl text-white/70 md:text-4xl">{serving.name} · {serving.serviceName}</p>}
      <div className="mt-10 w-full max-w-4xl">
        <p className="mb-3 text-2xl text-white/70 md:text-3xl">คิวถัดไป ({waiting.length} คิวรออยู่)</p>
        <div className="flex flex-wrap justify-center gap-3">
          {waiting.slice(0, 8).map((q) => (
            <span key={q.id} className="rounded-2xl bg-white/10 px-6 py-3 text-3xl font-bold md:text-5xl">
              {q.number}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
