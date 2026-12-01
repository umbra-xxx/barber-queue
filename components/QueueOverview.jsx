"use client";
import { Scissors } from "lucide-react";

// แสดงคิวปัจจุบัน + จำนวนคิวที่รอ (ใช้ในหน้าแรก)
export default function QueueOverview({ serving, waiting }) {
  return (
    <>
      <section className="rounded-3xl bg-ink p-8 text-center text-white">
        <p className="text-lg text-white/70">กำลังให้บริการ</p>
        <p className="my-2 text-8xl font-extrabold tracking-tight">
          {serving ? serving.number : "-"}
        </p>
        <p className="flex items-center justify-center gap-2 text-white/70">
          <Scissors size={18} />
          {serving ? serving.serviceName : "ยังไม่มีคิวที่กำลังให้บริการ"}
        </p>
      </section>

      <section className="mt-4 rounded-3xl bg-white p-6">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold">คิวที่รออยู่</h2>
          <p className="text-3xl font-extrabold">{waiting.length} <span className="text-base font-medium text-slate-500">คิว</span></p>
        </div>
        {waiting.length === 0 ? (
          <p className="mt-4 text-slate-500">ไม่มีคิวรอ เข้าใช้บริการได้เลย</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {waiting.map((q) => (
              <li key={q.id} className="rounded-xl bg-sky-50 px-4 py-2 text-xl font-bold text-sky-900">
                {q.number}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
