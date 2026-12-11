
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";

import Header from "../components/Header";
import { supabase } from "../lib/supabase";

export default function SignupPage() {
  const t = useTranslations("Signup");

  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [errorMessage, setErrorMessage] = useState<
    "" | "passwordTooShort" | "signupError"
  >("");

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setIsSuccess(false);
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const fullName = (formData.get("fullName") as string).trim();
    const email = (formData.get("email") as string).trim();
    const password = formData.get("password") as string;
    const phoneNumber = (formData.get("phoneNumber") as string).trim();
    const whatsappNumber = (formData.get("whatsappNumber") as string).trim();
    const accountType = formData.get("accountType") as string;

    if (password.length < 8) {
      setErrorMessage("passwordTooShort");
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone_number: phoneNumber,
            whatsapp_number: whatsappNumber,
            account_type: accountType,
          },
        },
      });

      if (error) {
        console.error("Signup error:", error.message);
        setErrorMessage("signupError");
        return;
      }

      setIsSuccess(true);
      form.reset();
    } catch (error) {
      console.error("Signup error:", error);
      setErrorMessage("signupError");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <section className="mx-auto max-w-xl px-6 py-12">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("title")}
          </h1>

          <p className="mt-3 text-gray-600">
            {t("description")}
          </p>

          <form onSubmit={handleSignup} className="mt-8 space-y-5">
            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("fullName")}
              </span>

              <input
                type="text"
                name="fullName"
                required
                autoComplete="name"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </label>

            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("email")}
              </span>

              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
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
                minLength={8}
                autoComplete="new-password"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
              />

              <p className="mt-2 text-sm text-gray-500">
                {t("passwordHint")}
              </p>
            </label>

            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("phoneNumber")}
              </span>

              <input
                type="tel"
                name="phoneNumber"
                required
                autoComplete="tel"
                placeholder="+226 70 00 00 00"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </label>

            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("whatsappNumber")}{" "}
                <span className="font-normal text-gray-500">
                  ({t("optional")})
                </span>
              </span>

              <input
                type="tel"
                name="whatsappNumber"
                placeholder="+226 70 00 00 00"
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </label>

            <label className="block">
              <span className="font-semibold text-gray-700">
                {t("accountType")}
              </span>

              <select
                name="accountType"
                required
                className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-3"
              >
                <option value="buyer">
                  {t("buyer")}
                </option>

                <option value="owner">
                  {t("owner")}
                </option>

                <option value="agent">
                  {t("agent")}
                </option>
              </select>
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
              disabled={loading}
              className="w-full rounded-lg bg-green-700 px-6 py-4 font-bold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {loading ? t("creating") : t("createAccount")}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {t("alreadyHaveAccount")}{" "}
            <Link
              href="/login"
              className="font-semibold text-green-700 hover:underline"
            >
              {t("signIn")}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
