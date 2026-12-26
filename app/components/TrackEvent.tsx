"use client";

import { useEffect } from "react";
import { track, type EventName } from "@/lib/track";

// Records an event when rendered, for server pages such as the 404.
export default function TrackEvent({ name }: { name: EventName }) {
  useEffect(() => track(name, location.pathname), [name]);
  return null;
}
