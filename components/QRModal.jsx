"use client";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { X, Copy, Check } from "lucide-react";

export default function QRModal({ queue, onClose }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/queue/${queue.id}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      window.prompt("คัดลอกลิงก์นี้", url);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog" aria-modal="true" onClick={onClose}
    >
      <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-end">
          <button onClick={onClose} aria-label="ปิด" className="rounded-full p-2 hover:bg-slate-100">
            <X size={24} />
          </button>
        </div>
        <p className="text-slate-500">คิวของ {queue.name}</p>
        <p className="mb-4 text-6xl font-extrabold">{queue.number}</p>
        <div className="mx-auto inline-block rounded-2xl border border-slate-200 p-4">
          <QRCodeSVG value={url} size={220} />
        </div>
        <p className="mt-3 text-sm text-slate-500">ให้ลูกค้าสแกนเพื่อดูสถานะคิวของตัวเอง</p>
        <button
          onClick={copy}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-4 text-lg font-bold text-white"
        >
          {copied ? <Check size={22} /> : <Copy size={22} />}
          {copied ? "คัดลอกแล้ว" : "คัดลอกลิงก์"}
        </button>
      </div>
    </div>
  );
}
