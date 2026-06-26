import { signIn } from "@/lib/auth";
import { input, btn, label } from "@/lib/ui";

export default function LoginPage() {
  async function login(formData: FormData) {
    "use server";
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/dashboard",
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="font-display text-4xl text-paper">Aster</div>
          <div className="mt-1 text-[11px] uppercase tracking-[0.25em] text-brass-soft">
            Front desk
          </div>
        </div>

        <form action={login} className="rounded-2xl border border-paper/10 bg-surface p-7 shadow-xl">
          <h1 className="font-display text-xl text-ink">Sign in</h1>
          <p className="mt-1 text-sm text-ink-soft">Staff access only.</p>

          <div className="mt-5">
            <div className={label}>Email</div>
            <input name="email" type="email" required className={input} placeholder="you@aster.test" />
          </div>
          <div className="mt-4">
            <div className={label}>Password</div>
            <input name="password" type="password" required className={input} placeholder="••••••••" />
          </div>

          <button type="submit" className={`${btn} mt-6 w-full`}>
            Sign in
          </button>
        </form>
      </div>
    </main>
  );
}
