"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/src/lib/store";
import type { Exam } from "@/src/lib/types";
import { addDays, todayStr } from "@/src/lib/utils";
import { Modal } from "./ui";
import { useFeedback } from "./Feedback";

interface Props {
  open: boolean;
  onClose: () => void;
  exam?: Exam | null;
}

export function ExamModal({ open, onClose, exam }: Props) {
  return (
    <Modal open={open} onClose={onClose} title={exam ? "تعديل الامتحان" : "امتحان جديد"}>
      <ExamForm key={exam?.id ?? "new"} exam={exam} onClose={onClose} />
    </Modal>
  );
}

function ExamForm({ exam, onClose }: { exam?: Exam | null; onClose: () => void }) {
  const { addExam, updateExam } = useStore();
  const { toast } = useFeedback();
  const [title, setTitle] = useState(exam?.title ?? "");
  const [date, setDate] = useState(exam?.date ?? addDays(todayStr(), 14));
  const [notes, setNotes] = useState(exam?.notes ?? "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;
    const input = { title: title.trim(), date, notes: notes.trim() };
    if (exam) updateExam(exam.id, input);
    else addExam(input);
    toast(exam ? "تم حفظ التعديلات" : "تمت إضافة الامتحان");
    onClose();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label" htmlFor="e-title">اسم الامتحان</label>
        <input
          id="e-title"
          className="input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="مثال: امتحان الفيزياء"
          autoFocus
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="e-date">تاريخ الامتحان</label>
        <input
          id="e-date"
          type="date"
          className="input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="e-notes">ملاحظات (اختياري)</label>
        <textarea
          id="e-notes"
          className="input min-h-20 resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثال: الفصول 3 إلى 6"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn btn-ghost">
          إلغاء
        </button>
        <button type="submit" className="btn btn-primary">
          {exam ? "حفظ التعديلات" : "إضافة الامتحان"}
        </button>
      </div>
    </form>
  );
}
