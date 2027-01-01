"use client";
import { useFormStatus } from "react-dom";

/** Delete button that asks before submitting its form. */
export default function ConfirmButton({ message = "Delete this?", label, children = "Delete" }: { message?: string; label?: string; children?: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="btn-text btn-danger"
      aria-label={label}
      disabled={pending}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {pending ? "Deleting…" : children}
    </button>
  );
}
