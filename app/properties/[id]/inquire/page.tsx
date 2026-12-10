
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Link from "next/link";
import Header from "../../../components/Header";
import { supabase } from "../../../lib/supabase";

export default function PropertyInquiryPage() {
  const t = useTranslations("PropertyInquiry");

  const params = useParams();
  const router = useRouter();
  const propertyId = String(params.id);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<
    "" | "signInRequired" | "submissionError"
  >("");
  const [success, setSuccess] = useState(false);

  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [country, setCountry] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadUser() {
      console.log("STEP 1: Starting authentication check");

      const { data, error: authError } =
        await supabase.auth.getUser();

      console.log("STEP 2: Authentication finished", {
        signedIn: !!data.user,
        error: authError?.message,
      });

      if (!data.user) {
        router.replace(
          `/login?redirect=/properties/${propertyId}/inquire`
        );
        return;
      }

      setUserId(data.user.id);
      setEmail(data.user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone_number, whatsapp_number")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profile) {
        setFullName(profile.full_name ?? "");
        setPhone(profile.phone_number ?? "");
        setWhatsapp(profile.whatsapp_number ?? "");
      }

      setLoading(false);
    }

    loadUser();
  }, [propertyId, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!userId) {
      setError("signInRequired");
      return;
    }

    setSubmitting(true);

    try {
      const { error: insertError } = await supabase
        .from("property_inquiries")
        .insert({
          property_id: Number(propertyId),
          user_id: userId,
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          whatsapp: whatsapp.trim() || null,
          country_of_residence: country.trim() || null,
          preferred_visit_date: visitDate || null,
          message: message.trim() || null,
        });

      if (insertError) {
        console.error(
          "Property inquiry submission error:",
          insertError
        );

        setError("submissionError");
        return;
      }

      setSuccess(true);
    } catch (unexpectedError) {
      console.error(
        "Unexpected inquiry error:",
        unexpectedError
      );

      setError("submissionError");
    } finally {
      setSubmitting(false);
    }
  }

  // Loading state
  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <Header />

        <p className="p-10 text-center text-gray-900">
          {t("loading")}
        </p>
      </main>
    );
  }

  // Success confirmation
  if (success) {
    return (
      <main className="min-h-screen bg-gray-50">
        <Header />

        <section className="mx-auto max-w-xl px-6 py-20 text-center">
          <h1 className="text-3xl font-bold text-green-800">
            {t("successTitle")}
          </h1>

          <p className="mt-4 text-gray-600">
            {t("successDescription")}
          </p>

          <Link
            href={`/properties/${propertyId}`}
            className="mt-8 inline-block rounded-lg bg-green-700 px-6 py-3 font-semibold text-white"
          >
            {t("backToProperty")}
          </Link>
        </section>
      </main>
    );
  }

  // Property inquiry form
  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <section className="mx-auto max-w-2xl px-6 py-12">
        <Link
          href={`/properties/${propertyId}`}
          className="text-sm font-semibold text-green-700"
        >
          ← {t("backToProperty")}
        </Link>

        <div className="mt-6 rounded-2xl border bg-white p-6 shadow-sm md:p-10">
          <h1 className="text-3xl font-bold text-gray-900">
            {t("title")}
          </h1>

          <p className="mt-3 text-gray-600">
            {t("description")}
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >
            <Field
              label={t("fullName")}
              value={fullName}
              onChange={setFullName}
              required
            />

            <Field
              label={t("email")}
              value={email}
              onChange={setEmail}
              type="email"
              required
            />

            <Field
              label={t("phone")}
              value={phone}
              onChange={setPhone}
              type="tel"
              required
            />

            <Field
              label={t("whatsapp")}
              value={whatsapp}
              onChange={setWhatsapp}
              type="tel"
            />

            <Field
              label={t("country")}
              value={country}
              onChange={setCountry}
            />

            <div>
              <label
                htmlFor="visitDate"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("visitDate")}
              </label>

              <input
                id="visitDate"
                type="date"
                value={visitDate}
                onChange={(e) =>
                  setVisitDate(e.target.value)
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-200"
              />
            </div>

            <div>
              <label
                htmlFor="inquiryMessage"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                {t("message")}
              </label>

              <textarea
                id="inquiryMessage"
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                rows={4}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-200"
                placeholder={t("messagePlaceholder")}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-sm text-red-600"
              >
                {t(error)}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-green-700 px-6 py-4 font-bold text-white hover:bg-green-800 disabled:opacity-50"
            >
              {submitting
                ? t("submitting")
                : t("submit")}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
};

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-700">
        {label}
      </span>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-200"
      />
    </label>
  );
}
