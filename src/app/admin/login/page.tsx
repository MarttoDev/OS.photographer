import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { LoginForm } from "@/components/admin/LoginForm";

export default async function AdminLoginPage() {
  await connection();
  if (await getCurrentAdmin()) redirect("/admin");

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4">
      <div className="w-full max-w-sm">
        <h1 className="login-rise font-sans text-3xl leading-tight font-bold tracking-normal text-white uppercase md:text-4xl">
          Panel de administración
        </h1>
        <div aria-hidden className="login-line mt-6 mb-10 h-px w-full bg-white/40" />
        <div className="login-rise">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
