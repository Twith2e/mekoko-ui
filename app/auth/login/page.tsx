import { Suspense } from "react";
import { LogIn } from "lucide-react";
import YarnDecoration from "@/app/_components/YarnDecoration";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sugar-milk px-4 py-16">
      <YarnDecoration />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-sand bg-white p-8 shadow-xl sm:p-10">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-strawberry-dust">
          <LogIn className="h-6 w-6 text-fluorescent-fire" />
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
