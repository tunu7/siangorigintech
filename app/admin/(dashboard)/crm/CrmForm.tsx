"use client";

import { useActionState } from "react";
import { button } from "@/app/admin/components/ui";
import type { FormState } from "./actions";

// Wraps a form that saves through a server action and shows its error or
// "Saved" state. Actions that redirect on success never return.
export default function CrmForm({
  action,
  submitLabel,
  className,
  children,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    {}
  );

  return (
    <form action={formAction} className={className}>
      {children}

      <div className="mt-6 flex items-center gap-4">
        <button type="submit" disabled={pending} className={button()}>
          {pending ? "Saving..." : submitLabel}
        </button>
        {state.error && (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        )}
        {state.saved && !pending && (
          <p role="status" className="text-sm text-brand">
            Saved ✓
          </p>
        )}
      </div>
    </form>
  );
}
