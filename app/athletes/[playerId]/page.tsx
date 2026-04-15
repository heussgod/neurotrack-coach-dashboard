import { notFound } from "next/navigation";

import { AthleteDetailView } from "@/components/neurotrack/athlete-detail-view";
import { getAthleteDetailBundle } from "@/lib/neurotrack-data";

export default async function AthleteDetailPage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const { playerId } = await params;
  const detail = getAthleteDetailBundle(playerId);

  if (!detail) {
    notFound();
  }

  return <AthleteDetailView detail={detail} />;
}
