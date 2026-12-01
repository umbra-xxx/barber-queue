"use client";
import Link from "next/link";
import { Monitor, Settings } from "lucide-react";
import { useTodayQueues } from "@/hooks/useTodayQueues";
import QueueOverview from "@/components/QueueOverview";

export default function HomePage() {
  const { serving, waiting, loading, error } = useTodayQueues();
  return (
    <main className="mx-auto max-w-xl p-4 pb-10">
      <header className="py-6">
        <h1 className="text-3xl font-extrabold">คิวร้านตัดผม</h1>
        <p className="text-slate-500">อัปเดตสถานะแบบ Real-time</p>
      </header>

      {error && (
        <p className="mb-4 rounded-2xl bg-red-50 p-4 text-red-700">
          เชื่อมต่อฐานข้อมูลไม่ได้: {error} — ตรวจสอบค่า Environment Variables และ Firestore Rules
        </p>
      )}
      {loading ? <p className="text-slate-500">กำลังโหลด...</p> : <QueueOverview serving={serving} waiting={waiting} />}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/admin" className="flex items-center justify-center gap-2 rounded-2xl bg-ink py-4 text-lg font-bold text-white">
          <Settings size={22} /> หน้าร้าน
        </Link>
        <Link href="/display" className="flex items-center justify-center gap-2 rounded-2xl border-2 border-ink py-4 text-lg font-bold">
          <Monitor size={22} /> จอแสดงผล
        </Link>
      </div>
    </main>
  );
}
