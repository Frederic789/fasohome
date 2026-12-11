
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import Header from "../components/Header";
import { supabase } from "../lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const t = useTranslations("ResetPassword");

  const [loading, setLoading] = useState(false);

  const [errorMessage, setErrorMessage] = useState<
    "" | "passwordTooShort" | "passwordMismatch" | "updateError"
  >("");

  const [isSuccess, setIsSuccess] = useState(false);

  async function handleUpdatePassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading || isSuccess) return;

    setLoading(true);
    setErrorMessage("");
    setIsSuccess(false);

    const formData = new FormData(event.currentTarget);

    const password = formData.get("password") as string;
    const confirmPassword = formData.get(
      "confirmPassword"
    ) as string;

    if (password.length < 8) {
      setErrorMessage("passwordTooShort");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("passwordMismatch");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        console.error("Password update error:", error.message);
        setErrorMessage("updateError");
        return;
      }

      setIsSuccess(true);

      setTimeout(() => {
        router.push("/profile");
        router.refresh();
      }, 1500);
    } catch (error) {
      console.error("Password update error:", error);
      setErrorMessage("updateError");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <section className="mx-auto max-w-lg px-6 py-14">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("title")}
          </h1>

          <p className="mt-3 text-gray-600">
            {t("description")}
          </p>

          <form
            onSubmit={handleUpdatePassword}
            className="mt-8 space-y-5"
          >
            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("newPassword")}
              </span>

              <input
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading || isSuccess}
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-green-700"
              />
            </label>

            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("confirmPassword")}
              </span>

              <input
                type="password"
                name="confirmPassword"
                required
                minLength={8}
                autoComplete="new-password"
                disabled={loading || isSuccess}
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

            {isSuccess && (
              <div
                role="status"
                className="rounded-lg bg-green-50 p-4 text-sm text-green-700"
              >
                {t("successMessage")}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || isSuccess}
              className="w-full rounded-lg bg-green-700 px-6 py-4 font-bold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {isSuccess
                ? t("redirecting")
                : loading
                  ? t("updating")
                  : t("updatePassword")}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
