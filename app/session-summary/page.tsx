import { SessionSummaryView } from "@/components/neurotrack/session-summary-view";
import { getSessionSummaryBundle } from "@/lib/neurotrack-data";

export default function SessionSummaryPage() {
  const summary = getSessionSummaryBundle();

  if (!summary) {
    return null;
  }

  return <SessionSummaryView summary={summary} />;
}
