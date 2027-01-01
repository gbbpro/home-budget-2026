"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="well max-w-xl">
      <h1>That didn’t go through</h1>
      <p className="mt-2">If you were saving, check that the amount is a plain number, such as 1,250.00. Otherwise the database may be unreachable for a moment.</p>
      <button type="button" className="btn mt-6" onClick={reset}>Try again</button>
    </div>
  );
}
