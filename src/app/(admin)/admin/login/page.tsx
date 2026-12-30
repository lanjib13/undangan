"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { BotanicalSprig } from "@/components/invitation/BotanicalOrnaments";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message ?? "Email atau kata sandi salah.");
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-sage px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/80 bg-ivory p-8 shadow-2xl">
        <div className="text-center">
          <BotanicalSprig className="mx-auto mb-2 h-7 w-20 text-sage/70" />
          <h1 className="font-serif text-3xl font-semibold text-forest">
            Dashboard Admin
          </h1>
          <p className="mt-1 text-sm text-muted">
            Masuk untuk mengelola tamu, ucapan, dan pengaturan undangan.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <Input
            id="email"
            label="Email Admin"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@contoh.com"
          />

          <Input
            id="password"
            label="Kata Sandi"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan kata sandi"
          />

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            className="w-full"
          >
            <Lock className="h-4 w-4" />
            {isLoading ? "Memverifikasi..." : "Masuk"}
          </Button>
        </form>
      </div>
    </main>
  );
}
