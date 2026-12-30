import type { Metadata } from "next";
import CoursesView from "./CoursesView";

export const metadata: Metadata = { title: "Mata Pelajaran" };

export default function CoursesPage() {
  return <CoursesView />;
}
