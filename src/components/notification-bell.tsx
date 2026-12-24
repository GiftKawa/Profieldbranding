"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatDate } from "@/lib/format";

type Notice = {
  id: number;
  title: string;
  body: string;
  href: string;
  created_at: string;
  read: boolean;
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [notices, setNotices] = useState<Notice[]>([]);

  async function load() {
    const response = await fetch("/api/admin/notifications");
    if (!response.ok) return;
    const body = (await response.json()) as { unread: number; notifications: Notice[] };
    setUnread(body.unread);
    setNotices(body.notifications);
  }

  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      const response = await fetch("/api/admin/notifications");
      if (!response.ok || cancelled) return;
      const body = (await response.json()) as { unread: number; notifications: Notice[] };
      setUnread(body.unread);
      setNotices(body.notifications);
    }
    void refresh();
    const timer = window.setInterval(() => void refresh(), 20000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  async function markAll() {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ all: true }),
    });
    await load();
  }

  async function openNotice(id: number) {
    await fetch("/api/admin/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-ink"
        aria-expanded={open}
        aria-label={unread ? `${unread} unread notifications` : "Notifications"}
        onClick={() => setOpen((value) => !value)}
      >
        <span aria-hidden="true">🔔</span>
        {unread ? (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-red px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-3 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">Notifications</p>
            <button type="button" className="text-xs font-bold text-blue" onClick={() => void markAll()}>
              Mark all read
            </button>
          </div>
          <div className="mt-2 grid max-h-80 gap-2 overflow-y-auto">
            {notices.map((notice) => (
              <Link
                key={notice.id}
                href={notice.href}
                className={`rounded-xl px-3 py-2 no-underline ${notice.read ? "bg-paper" : "bg-paper-2"}`}
                onClick={() => void openNotice(notice.id)}
              >
                <p className="text-sm font-bold text-ink">{notice.title}</p>
                <p className="text-sm text-muted">{notice.body}</p>
                <p className="mt-1 text-xs text-muted">{formatDate(notice.created_at)}</p>
              </Link>
            ))}
            {notices.length === 0 ? <p className="px-1 py-3 text-sm text-muted">No notifications yet.</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
