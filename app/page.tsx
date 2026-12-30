import PageShell from "@/components/PageShell";
import CalendarCard from "@/components/home/CalendarCard";
import { ActivityCard, AnnouncementCard, ProgressCard, QuickAccessCard } from "@/components/home/DashboardCards";
import UpcomingCard from "@/components/home/UpcomingCard";
import Greeting from "@/components/home/Greeting";
import HeroStats from "@/components/home/HeroStats";
import JuiCard from "@/components/home/JuiCard";
import PathCard from "@/components/home/PathCard";
import TodayCard from "@/components/home/TodayCard";
import { heroMessage, student } from "@/lib/data";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <PageShell size="hero" pageName="Dashboard" title={<Greeting name={student.firstName} />} subtitle={heroMessage} action={<HeroStats />}>
      <JuiCard />

      <div className={styles.main}>
        <PathCard />
        <TodayCard />
      </div>

      <div className={styles.cards}>
        <UpcomingCard />
        <CalendarCard />
        <AnnouncementCard />
        <ProgressCard />
        <ActivityCard />
        <QuickAccessCard />
      </div>
    </PageShell>
  );
}
