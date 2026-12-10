
"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";

import Header from "../components/Header";
import { supabase } from "../lib/supabase";

type LoginErrorKey =
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "tooManyRequests"
  | "networkError"
  | "loginError"
  | "";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("Login");

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] =
    useState<LoginErrorKey>("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (error) {
        console.error("Login error:", error);

        const message = error.message.toLowerCase();

        if (
          error.code === "invalid_credentials" ||
          message.includes("invalid login credentials")
        ) {
          setErrorMessage("invalidCredentials");
        } else if (
          error.code === "email_not_confirmed" ||
          message.includes("email not confirmed")
        ) {
          setErrorMessage("emailNotConfirmed");
        } else if (
          error.status === 429 ||
          error.code === "over_request_rate_limit" ||
          message.includes("rate limit") ||
          message.includes("too many requests")
        ) {
          setErrorMessage("tooManyRequests");
        } else if (
          message.includes("failed to fetch") ||
          message.includes("network")
        ) {
          setErrorMessage("networkError");
        } else {
          setErrorMessage("loginError");
        }

        return;
      }

      if (data.user) {
        const redirect = searchParams.get("redirect");

        let safeRedirect = "/";

        if (
          redirect &&
          redirect.startsWith("/") &&
          !redirect.startsWith("//") &&
          !redirect.includes("\\")
        ) {
          try {
            const redirectUrl = new URL(
              redirect,
              window.location.origin
            );

            if (
              redirectUrl.origin === window.location.origin &&
              !redirectUrl.pathname.startsWith("//")
            ) {
              safeRedirect =
                redirectUrl.pathname +
                redirectUrl.search +
                redirectUrl.hash;
            }
          } catch {
            safeRedirect = "/";
          }
        }

        router.push(safeRedirect);
        router.refresh();
      } else {
        setErrorMessage("loginError");
      }
    } catch (error) {
      console.error("Unexpected login error:", error);

      if (
        error instanceof TypeError ||
        (error instanceof Error &&
          error.message.toLowerCase().includes("network"))
      ) {
        setErrorMessage("networkError");
      } else {
        setErrorMessage("loginError");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-lg px-6 py-14">
      <div className="rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">
          {t("title")}
        </h1>

        <p className="mt-3 text-gray-600">
          {t("description")}
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <label className="block">
            <span className="font-semibold text-gray-700">
              {t("email")}
            </span>

            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
            />
          </label>

          <label className="block">
            <span className="font-semibold text-gray-700">
              {t("password")}
            </span>

            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
            />
          </label>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              {t(errorMessage)}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-700 px-6 py-4 font-bold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t("signingIn") : t("signIn")}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-green-700 hover:underline"
          >
            {t("forgotPassword")}
          </Link>
        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          {t("noAccount")}{" "}
          <Link
            href="/signup"
            className="font-semibold text-green-700 hover:underline"
          >
            {t("createAccount")}
          </Link>
        </p>
      </div>
    </section>
  );
}

export default function LoginPage() {
  const t = useTranslations("Login");

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <Suspense
        fallback={
          <p className="py-14 text-center">
            {t("loading")}
          </p>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
