"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Clock, Users, Scissors, Home } from "lucide-react";
import { useTodayQueues } from "@/hooks/useTodayQueues";
import { waitInfo } from "@/lib/queue";

const THEMES = {
  waiting: { bg: "bg-sky-50", ring: "border-sky-300", text: "text-sky-900", title: "รอคิวตามปกติ", msg: "เราจะอัปเดตสถานะให้อัตโนมัติ ไม่ต้องรีเฟรชหน้านี้" },
  next: { bg: "bg-yellow-100", ring: "border-yellow-400", text: "text-yellow-900", title: "เตรียมตัว!", msg: "เหลืออีก 1 คิวจะถึงคิวของคุณ กรุณาเตรียมตัวเข้าร้านได้เลย" },
  serving: { bg: "bg-green-100", ring: "border-green-500", text: "text-green-900", title: "ถึงคิวของคุณแล้ว!", msg: "เชิญเข้ารับบริการ" },
  done: { bg: "bg-slate-200", ring: "border-slate-400", text: "text-slate-700", title: "เสร็จสิ้นแล้ว", msg: "ขอบคุณที่ใช้บริการ แล้วพบกันใหม่" },
  skipped: { bg: "bg-red-100", ring: "border-red-400", text: "text-red-900", title: "ข้ามคิวของคุณแล้ว", msg: "กรุณาติดต่อพนักงานที่ร้านเพื่อขอคิวใหม่" },
};

export default function CustomerQueuePage() {
  const { id } = useParams();
  const { sorted, serving, waiting, loading, error, now } = useTodayQueues();
  const mine = sorted.find((q) => q.id === id);

  if (loading) return <Shell><p className="py-20 text-center text-slate-500">กำลังโหลดคิวของคุณ...</p></Shell>;
  if (error) return <Shell><p className="rounded-2xl bg-red-50 p-4 text-red-700">เชื่อมต่อไม่ได้: {error}</p></Shell>;
  if (!mine) {
    return (
      <Shell>
        <div className="rounded-3xl bg-white p-8 text-center">
          <p className="text-2xl font-bold">ไม่พบคิวนี้</p>
          <p className="mt-2 text-slate-500">คิวอาจเป็นของวันก่อนหน้า หรือถูกล้างแล้ว กรุณาขอ QR Code ใหม่จากพนักงาน</p>
        </div>
      </Shell>
    );
  }

  const { ahead, minutes } = waitInfo(mine, serving, waiting, now);
  let key = mine.status;
  if (mine.status === "waiting") key = ahead === 0 ? "next" : "waiting";
  const t = THEMES[key];
  const active = mine.status === "waiting";

  return (
    <Shell>
      <section className={`rounded-3xl border-4 p-8 text-center ${t.bg} ${t.ring} ${t.text}`}>
        <p className="text-lg">คิวของ {mine.name}</p>
        <p className="my-2 text-9xl font-extrabold tracking-tight">{mine.number}</p>
        <p className="text-3xl font-extrabold">{t.title}</p>
        <p className="mt-2 text-lg">{t.msg}</p>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3">
        <Stat icon={<Scissors size={20} />} label="กำลังให้บริการ" value={serving ? serving.number : "-"} />
        <Stat icon={<Users size={20} />} label="คิวก่อนหน้าคุณ" value={active ? `${ahead} คิว` : "-"} />
      </section>

      {active && (
        <section className="mt-3 flex items-center gap-4 rounded-3xl bg-white p-6">
          <Clock size={32} />
          <div>
            <p className="text-slate-500">เวลารอโดยประมาณ</p>
            <p className="text-3xl font-extrabold">{minutes > 0 ? `${minutes} นาที` : "ไม่กี่นาที"}</p>
          </div>
        </section>
      )}

      <p className="mt-4 text-center text-slate-500">บริการ: {mine.serviceName} ({mine.duration} นาที) · {mine.barber}</p>
    </Shell>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="rounded-3xl bg-white p-5">
      <p className="flex items-center gap-2 text-slate-500">{icon}{label}</p>
      <p className="mt-1 text-3xl font-extrabold">{value}</p>
    </div>
  );
}

function Shell({ children }) {
  return (
    <main className="mx-auto max-w-xl p-4 pb-10">
      <header className="flex items-center justify-between py-4">
        <h1 className="text-xl font-bold">สถานะคิวของคุณ</h1>
        <Link href="/" aria-label="หน้าแรก" className="rounded-full p-2 hover:bg-slate-200"><Home size={22} /></Link>
      </header>
      {children}
    </main>
  );
}
