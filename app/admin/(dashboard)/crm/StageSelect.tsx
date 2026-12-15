"use client";

import { useRef } from "react";
import {
  DEAL_STAGES,
  STAGE_LABELS,
  type DealStage,
} from "@/lib/crm-shared";
import { moveDeal } from "./actions";

// Changes a deal's stage in place: submits as soon as the choice changes.
export default function StageSelect({
  id,
  stage,
}: {
  id: string;
  stage: DealStage;
}) {
  const form = useRef<HTMLFormElement>(null);

  return (
    <form ref={form} action={moveDeal}>
      <input type="hidden" name="id" value={id} />
      <select
        name="stage"
        defaultValue={stage}
        aria-label="Move to stage"
        onChange={() => form.current?.requestSubmit()}
        className="w-full rounded-md border border-line bg-paper px-2 py-1 text-xs text-ink-soft outline-none focus:border-ink"
      >
        {DEAL_STAGES.map((value) => (
          <option key={value} value={value}>
            {STAGE_LABELS[value]}
          </option>
        ))}
      </select>
    </form>
  );
}
