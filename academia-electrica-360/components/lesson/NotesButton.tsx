"use client";
import { useState, useTransition } from "react";
import { notesReadAction } from "@/app/actions/learning";
import { Icon } from "@/components/Icon";

export function NotesButton({ lessonId, done, preview }: { lessonId: number; done: boolean; preview: boolean }) {
  const [ok, setOk] = useState(done);
  const [p, start] = useTransition();
  if (preview) return null;
  return ok ? <span className="chip !bg-green-100 !text-ok"><Icon name="check" size={14} className="mr-1" />Apuntes leídos</span> :
    <button className="btn-ghost" disabled={p} onClick={() => start(async () => { await notesReadAction(lessonId); setOk(true); })}>Marcar apuntes como leídos</button>;
}
