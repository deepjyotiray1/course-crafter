"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function MarkLessonComplete({ courseId, lessonIndex, completed }: { courseId: string; lessonIndex: number; completed: boolean }) {
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(completed);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function markComplete() {
    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/course/${courseId}/progress`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lessonIndex }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save lesson progress.");
      setDone(true);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save lesson progress.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="mt-10 border-t border-zinc-800 pt-8"><div className="flex justify-end"><Button onClick={markComplete} disabled={saving || done}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}{done ? "Lesson completed" : "Mark as completed"}</Button></div>{error && <p role="alert" className="mt-3 text-right text-sm text-red-300">{error}</p>}</div>;
}
