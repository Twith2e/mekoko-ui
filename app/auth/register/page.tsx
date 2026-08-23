import { Sparkles } from "lucide-react";
import YarnDecoration from "@/app/_components/YarnDecoration";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-sugar-milk px-4 py-16">
      <YarnDecoration />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-sand bg-white p-8 shadow-xl sm:p-10">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-strawberry-dust">
          <Sparkles className="h-6 w-6 text-fluorescent-fire" />
        </div>
        <RegisterForm />
      </div>
    </section>
  );
}
