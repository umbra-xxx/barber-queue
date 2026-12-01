"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, SkipForward, QrCode, Trash2, UserPlus, Lock, Monitor, X } from "lucide-react";
import { useTodayQueues } from "@/hooks/useTodayQueues";
import {
  BARBERS, SERVICES, addQueue, completeAndNext, resetAll, skipCurrent, skipWaiting,
} from "@/lib/queue";
import QRModal from "@/components/QRModal";

const PIN = process.env.NEXT_PUBLIC_ADMIN_PIN || "";

export default function AdminPage() {
  const [ok, setOk] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try { setOk(sessionStorage.getItem("admin_ok") === "1"); } catch {}
    setReady(true);
  }, []);

  if (!ready) return null;
  if (!ok) return <PinGate onOk={() => { try { sessionStorage.setItem("admin_ok", "1"); } catch {} setOk(true); }} />;
  return <Dashboard />;
}

function PinGate({ onOk }) {
  const [pin, setPin] = useState("");
  const [bad, setBad] = useState(false);

  function submit(e) {
    e.preventDefault();
    if (PIN && pin === PIN) onOk();
    else { setBad(true); setPin(""); }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center p-6">
      <div className="rounded-3xl bg-white p-8 text-center">
        <Lock className="mx-auto mb-3" size={36} />
        <h1 className="text-2xl font-extrabold">เข้าสู่หน้าร้าน</h1>
        <p className="mb-5 text-slate-500">กรอกรหัส PIN 4 หลัก</p>
        <form onSubmit={submit}>
          <input
            type="password" inputMode="numeric" maxLength={4} autoFocus value={pin}
            onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setBad(false); }}
            className="w-full rounded-2xl border-2 border-slate-300 py-4 text-center text-4xl tracking-[0.6em]"
            aria-label="รหัส PIN"
          />
          {bad && <p className="mt-3 text-red-600">{PIN ? "PIN ไม่ถูกต้อง ลองใหม่อีกครั้ง" : "ยังไม่ได้ตั้งค่า NEXT_PUBLIC_ADMIN_PIN"}</p>}
          <button className="mt-5 w-full rounded-2xl bg-ink py-4 text-xl font-bold text-white">เข้าสู่ระบบ</button>
        </form>
        <Link href="/" className="mt-4 inline-block text-slate-500 underline">กลับหน้าแรก</Link>
      </div>
    </main>
  );
}

function Dashboard() {
  const { serving, waiting, loading, error } = useTodayQueues();
  const [qr, setQr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function run(fn) {
    setBusy(true); setMsg("");
    try { return await fn(); }
    catch (e) { setMsg("เกิดข้อผิดพลาด: " + e.message); }
    finally { setBusy(false); }
  }

  const reset = () => {
    if (!window.confirm("ล้างคิวทั้งหมดและเริ่มนับ A01 ใหม่ ใช่หรือไม่?")) return;
    run(resetAll);
  };

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pb-16">
      <header className="flex items-center justify-between py-3">
        <h1 className="text-2xl font-extrabold">จัดการคิว</h1>
        <div className="flex gap-2">
          <Link href="/display" target="_blank" className="flex items-center gap-1 rounded-xl border-2 border-ink px-3 py-2 font-bold">
            <Monitor size={18} /> จอหน้าร้าน
          </Link>
        </div>
      </header>

      {(error || msg) && <p className="rounded-2xl bg-red-50 p-4 text-red-700">{error || msg}</p>}

      {/* คิวปัจจุบัน */}
      <section className="rounded-3xl bg-ink p-6 text-white">
        <p className="text-white/70">กำลังให้บริการ</p>
        {serving ? (
          <>
            <p className="text-7xl font-extrabold">{serving.number}</p>
            <p className="text-xl">{serving.name} · {serving.serviceName} ({serving.duration} นาที) · {serving.barber}</p>
          </>
        ) : (
          <p className="py-4 text-2xl font-bold">{loading ? "กำลังโหลด..." : "ยังไม่มีคิวที่กำลังให้บริการ"}</p>
        )}
        <div className="mt-5 grid gap-3">
          <button
            disabled={busy || (!serving && waiting.length === 0)}
            onClick={() => run(() => completeAndNext(serving, waiting))}
            className="flex items-center justify-center gap-2 rounded-2xl bg-green-500 py-5 text-xl font-extrabold text-white disabled:opacity-40"
          >
            <CheckCircle2 size={26} />
            {serving ? "เสร็จสิ้น & เรียกคิวถัดไป" : "เรียกคิวถัดไป"}
          </button>
          {serving && (
            <button
              disabled={busy}
              onClick={() => run(() => skipCurrent(serving, waiting))}
              className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 py-4 text-lg font-bold disabled:opacity-40"
            >
              <SkipForward size={22} /> ข้ามคิว
            </button>
          )}
        </div>
      </section>

      <QuickAdd disabled={busy} onAdded={setQr} onError={setMsg} />

      {/* รายการรอ */}
      <section className="rounded-3xl bg-white p-5">
        <h2 className="mb-3 text-xl font-bold">คิวที่รออยู่ ({waiting.length})</h2>
        {waiting.length === 0 ? (
          <p className="text-slate-500">ยังไม่มีคิวรอ เพิ่มคิวจากฟอร์มด้านบน</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {waiting.map((q) => (
              <li key={q.id} className="flex items-center gap-3 py-3">
                <span className="w-16 text-2xl font-extrabold">{q.number}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-bold">{q.name}</p>
                  <p className="text-sm text-slate-500">{q.serviceName} · {q.duration} นาที · {q.barber}</p>
                </div>
                <button onClick={() => setQr(q)} aria-label={`QR Code ${q.number}`} className="rounded-xl bg-sky-100 p-3 text-sky-900">
                  <QrCode size={22} />
                </button>
                <button
                  onClick={() => window.confirm(`ข้ามคิว ${q.number}?`) && run(() => skipWaiting(q))}
                  aria-label={`ข้ามคิว ${q.number}`} className="rounded-xl bg-slate-100 p-3"
                >
                  <X size={22} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button onClick={reset} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-red-300 py-4 font-bold text-red-700 disabled:opacity-40">
        <Trash2 size={20} /> ล้างคิวประจำวัน
      </button>

      {qr && <QRModal queue={qr} onClose={() => setQr(null)} />}
    </main>
  );
}

function QuickAdd({ disabled, onAdded, onError }) {
  const [name, setName] = useState("");
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [barber, setBarber] = useState(BARBERS[BARBERS.length - 1]);
  const [saving, setSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true); onError("");
    try {
      const service = SERVICES.find((s) => s.id === serviceId);
      const q = await addQueue({ name: name.trim(), service, barber });
      setName("");
      onAdded(q); // เปิด QR ให้ลูกค้าสแกนทันที
    } catch (err) {
      onError("เพิ่มคิวไม่สำเร็จ: " + err.message);
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl bg-white p-5">
      <h2 className="flex items-center gap-2 text-xl font-bold"><UserPlus size={22} /> เพิ่มคิวด่วน</h2>
      <input
        value={name} onChange={(e) => setName(e.target.value)} placeholder="ชื่อเล่นลูกค้า" maxLength={30}
        className="w-full rounded-2xl border-2 border-slate-200 px-4 py-4 text-xl" aria-label="ชื่อเล่นลูกค้า"
      />
      <div className="grid gap-2 sm:grid-cols-3">
        {SERVICES.map((s) => (
          <button
            type="button" key={s.id} onClick={() => setServiceId(s.id)} aria-pressed={serviceId === s.id}
            className={`rounded-2xl border-2 px-3 py-3 text-left ${serviceId === s.id ? "border-ink bg-ink text-white" : "border-slate-200"}`}
          >
            <span className="block text-lg font-bold">{s.name}</span>
            <span className="text-sm opacity-70">{s.duration} นาที</span>
          </button>
        ))}
      </div>
      <select
        value={barber} onChange={(e) => setBarber(e.target.value)} aria-label="เลือกช่าง"
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-4 text-lg"
      >
        {BARBERS.map((b) => <option key={b}>{b}</option>)}
      </select>
      <button disabled={disabled || saving || !name.trim()} className="w-full rounded-2xl bg-ink py-5 text-xl font-extrabold text-white disabled:opacity-40">
        {saving ? "กำลังเพิ่ม..." : "เพิ่มคิว"}
      </button>
    </form>
  );
}
