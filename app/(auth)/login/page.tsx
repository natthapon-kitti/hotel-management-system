import { signIn } from "@/lib/auth";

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
    <main className="flex min-h-screen items-center justify-center">
      <form action={login} className="flex w-80 flex-col gap-3 rounded-lg border p-6">
        <h1 className="text-xl font-semibold">HMS Staff Login</h1>
        <input name="email" type="email" placeholder="Email" required className="rounded border p-2" />
        <input name="password" type="password" placeholder="Password" required className="rounded border p-2" />
        <button type="submit" className="rounded bg-black p-2 text-white">Sign in</button>
      </form>
    </main>
  );
}
