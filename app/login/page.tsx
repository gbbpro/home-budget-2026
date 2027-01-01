import LoginForm from "./LoginForm";
import { Mark } from "@/components/ui";

export default function LoginPage() {
  return (
    <main className="shell grid min-h-dvh content-center py-10">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="flex items-center gap-2"><Mark /> Home Budget</h1>
        <p className="mb-8 mt-2 text-muted">Sign in to continue</p>
        <LoginForm />
      </div>
    </main>
  );
}
