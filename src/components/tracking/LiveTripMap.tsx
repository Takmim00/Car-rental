"use client";

import dynamic from "next/dynamic";

const LiveTripMapInner = dynamic(() => import("./LiveTripMapInner"), {
  ssr: false,
  loading: () => (
    <div className="border border-hairline bg-surface p-6 font-mono text-xs text-muted">
      Loading OpenStreetMap live tracking canvas...
    </div>
  ),
});

export default function LiveTripMap({
  bookingId,
  timelineStatus,
}: {
  bookingId: string;
  timelineStatus?: string;
}) {
  return (
    <LiveTripMapInner bookingId={bookingId} timelineStatus={timelineStatus} />
  );
}
