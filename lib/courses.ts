"use client";

import { useCallback } from "react";
import { chapterPaths, courseDetails, courses, defaultBookmarks, type Chapter, type Course } from "@/lib/data";
import { useStoredState } from "@/lib/useStoredState";

/** Semua bab satu mapel, berurutan. Bab yang sedang berjalan ditandai `active`. */
export function chaptersOf(course: Course): (Chapter & { active?: boolean })[] {
  const { before = [], after = [] } = courseDetails[course.id] ?? {};
  const lessons = chapterPaths.find((p) => p.courseId === course.id)?.lessons ?? [];
  return [...before, { label: course.chapter, topic: course.topic, lessons, active: true }, ...after];
}

export const bookmarkKey = (courseId: string, title: string) => `${courseId}:${title}`;

/** Bookmark materi, disimpan di localStorage. Yang terbaru di atas. */
export function useBookmarks() {
  const [keys, setKeys] = useStoredState<string[]>("bookmarks", defaultBookmarks);
  const toggle = useCallback((key: string) => setKeys(keys.includes(key) ? keys.filter((k) => k !== key) : [key, ...keys]), [keys, setKeys]);

  // Materi yang sudah tidak ada di data dilewati.
  const items = keys.flatMap((key) => {
    const at = key.indexOf(":");
    const course = courses.find((c) => c.id === key.slice(0, at));
    const title = key.slice(at + 1);
    const chapter = course && chaptersOf(course).find((ch) => ch.lessons.some((l) => l.title === title));
    return course && chapter ? [{ key, course, title, chapter: chapter.label }] : [];
  });
  return { keys, items, toggle };
}
