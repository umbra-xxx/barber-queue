import {
  collection, doc, getDocs, runTransaction, writeBatch,
} from "firebase/firestore";
import { getDb } from "./firebase";

// ====== ตั้งค่าบริการและช่าง (แก้ไขได้ตามร้าน) ======
export const SERVICES = [
  { id: "cut", name: "ตัดผมชาย", duration: 30 },
  { id: "wash", name: "สระ-ซอย", duration: 45 },
  { id: "shave", name: "โกนหนวด", duration: 15 },
];
export const BARBERS = ["ช่างSun", "ช่างDoom", "ช่างTom", "ไม่ระบุช่าง"];

// วันที่ตามเวลาไทย รูปแบบ YYYY-MM-DD
export const todayStr = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });

export function splitQueues(list) {
  const sorted = [...list].sort((a, b) => a.seq - b.seq);
  return {
    sorted,
    serving: sorted.find((q) => q.status === "serving") || null,
    waiting: sorted.filter((q) => q.status === "waiting"),
  };
}

// คำนวณจำนวนคิวก่อนหน้าและเวลารอโดยประมาณ (นาที)
export function waitInfo(queue, serving, waiting, now) {
  const ahead = waiting.filter((q) => q.seq < queue.seq);
  let minutes = ahead.reduce((s, q) => s + q.duration, 0);
  if (serving) {
    const elapsed = serving.startedAt ? (now - serving.startedAt) / 60000 : 0;
    minutes += Math.max(0, Math.ceil(serving.duration - elapsed));
  }
  return { ahead: ahead.length, minutes };
}

export async function addQueue({ name, service, barber }) {
  const db = getDb();
  const date = todayStr();
  const counterRef = doc(db, "counters", date);
  const qRef = doc(collection(db, "queues"));
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(counterRef);
    const seq = (snap.exists() ? snap.data().last : 0) + 1;
    const number = "A" + String(seq).padStart(2, "0");
    tx.set(counterRef, { last: seq });
    tx.set(qRef, {
      date, seq, number,
      name,
      serviceId: service.id,
      serviceName: service.name,
      duration: service.duration,
      barber,
      status: "waiting",
      createdAt: Date.now(),
    });
    return { id: qRef.id, number, name };
  });
}

// จบคิวปัจจุบัน (done หรือ skipped) แล้วเรียกคิวถัดไป
async function finishAndCallNext(serving, waiting, finalStatus) {
  const db = getDb();
  const batch = writeBatch(db);
  const now = Date.now();
  if (serving) {
    batch.update(doc(db, "queues", serving.id), { status: finalStatus, finishedAt: now });
  }
  if (waiting[0]) {
    batch.update(doc(db, "queues", waiting[0].id), { status: "serving", startedAt: now });
  }
  await batch.commit();
}

export const completeAndNext = (serving, waiting) =>
  finishAndCallNext(serving, waiting, "done");
export const skipCurrent = (serving, waiting) =>
  finishAndCallNext(serving, waiting, "skipped");

export async function skipWaiting(q) {
  const batch = writeBatch(getDb());
  batch.update(doc(getDb(), "queues", q.id), { status: "skipped", finishedAt: Date.now() });
  await batch.commit();
}

// ล้างคิวทั้งหมด + รีเซ็ตเลขคิว
export async function resetAll() {
  const db = getDb();
  const refs = [];
  (await getDocs(collection(db, "queues"))).forEach((d) => refs.push(d.ref));
  (await getDocs(collection(db, "counters"))).forEach((d) => refs.push(d.ref));
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    refs.slice(i, i + 400).forEach((r) => batch.delete(r));
    await batch.commit();
  }
}
