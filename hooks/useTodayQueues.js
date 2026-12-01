"use client";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { getDb } from "@/lib/firebase";
import { splitQueues, todayStr } from "@/lib/queue";

// Real-time listener ของคิววันนี้ (query เงื่อนไขเดียว ไม่ต้องสร้าง index)
export function useTodayQueues() {
  const [date, setDate] = useState(todayStr());
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      setDate((d) => { const n = todayStr(); return n === d ? d : n; });
    }, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let unsub = () => {};
    try {
      const q = query(collection(getDb(), "queues"), where("date", "==", date));
      unsub = onSnapshot(
        q,
        (snap) => {
          setList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
          setLoading(false);
        },
        (e) => { setError(e.message); setLoading(false); }
      );
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
    return () => unsub();
  }, [date]);

  const split = useMemo(() => splitQueues(list), [list]);
  return { ...split, loading, error, now };
}
