import { AdminAnalyticsView } from "@/components/dashboard/admin-analytics-view";

export default function AdminAnalyticsPage() {
  return (
    <section className="container py-10">
      <h1 className="text-3xl font-black">Analytics</h1>
      <p className="mt-2 text-sm text-muted-foreground">Live analytics from backend metrics endpoint.</p>
      <div className="mt-6">
        <AdminAnalyticsView />
      </div>
    </section>
  );
}
