import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import { courseDetails, courses, tasks } from "@/lib/data";
import TaskView from "./TaskView";
import TimeLeft from "./TimeLeft";

type Props = { params: Promise<{ tugas: string }> };

// Semua halamannya sudah dibuat saat build, jadi tidak perlu tampilan tunggu.
export const instant = false;
export const generateStaticParams = () => tasks.map(({ slug }) => ({ tugas: slug }));

const find = async (params: Props["params"]) => {
  const { tugas } = await params;
  return tasks.find((t) => t.slug === tugas);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await find(params))?.title };
}

export default async function TaskPage({ params }: Props) {
  const task = await find(params);
  if (!task) notFound();
  const tutor = courseDetails[courses.find((c) => c.name === task.subject)?.id ?? ""]?.tutor;

  return (
    <PageShell
      parent={{ href: "/ujian-tugas", label: "Ujian & Tugas", here: "Detail tugas" }}
      title={task.title}
      pageName={`Detail tugas, ${task.title}`}
      subtitle={`${task.subject}.${tutor ? ` Tutor: ${tutor}.` : ""}`}
      action={<TimeLeft taskId={task.id} />}
    >
      <TaskView key={task.id} taskId={task.id} />
    </PageShell>
  );
}
