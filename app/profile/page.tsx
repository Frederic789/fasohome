
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";

import Header from "../components/Header";
import { supabase } from "../lib/supabase";

type Profile = {
  id: string;
  full_name: string | null;
  phone_number: string | null;
  whatsapp_number: string | null;
  account_type: string;
  created_at: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const t = useTranslations("Profile");

  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      setHasError(false);

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          router.replace("/login");
          return;
        }

        setUser(user);

        const { data: profileData, error: profileError } =
          await supabase
            .from("profiles")
            .select("*")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
          console.error("Profile loading error:", profileError.message);
          setHasError(true);
          return;
        }

        setProfile(profileData);
      } catch (error) {
        console.error("Profile loading error:", error);
        setHasError(true);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  function getAccountTypeLabel(accountType?: string | null) {
    switch (accountType) {
      case "buyer":
        return t("buyer");

      case "owner":
        return t("owner");

      case "agent":
        return t("agent");

      case "agency":
        return t("agency");

      case "admin":
        return t("admin");

      default:
        return accountType || t("notProvided");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50">
        <Header />

        <div className="mx-auto max-w-4xl px-6 py-16">
          <p className="text-gray-600">
            {t("loading")}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-3xl font-bold text-green-700">
              {profile?.full_name?.charAt(0).toUpperCase() ||
                t("defaultInitial")}
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {profile?.full_name || t("defaultUser")}
              </h1>

              <p className="mt-1 text-gray-600">
                {user?.email}
              </p>
            </div>
          </div>

          {hasError && (
            <div
              role="alert"
              className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              {t("loadError")}
            </div>
          )}

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <ProfileItem
              label={t("fullName")}
              value={profile?.full_name}
              fallback={t("notProvided")}
            />

            <ProfileItem
              label={t("email")}
              value={user?.email}
              fallback={t("notProvided")}
            />

            <ProfileItem
              label={t("phoneNumber")}
              value={profile?.phone_number}
              fallback={t("notProvided")}
            />

            <ProfileItem
              label={t("whatsappNumber")}
              value={profile?.whatsapp_number}
              fallback={t("notProvided")}
            />

            <ProfileItem
              label={t("accountType")}
              value={getAccountTypeLabel(profile?.account_type)}
              fallback={t("notProvided")}
            />
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/profile/edit"
              className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
            >
              {t("editProfile")}
            </Link>

            {profile?.account_type === "agency" ? (
              <Link
                href="/agency/dashboard"
                className="rounded-lg border border-green-700 px-6 py-3 font-semibold text-green-700 hover:bg-green-50"
              >
                {t("agencyDashboard")}
              </Link>
            ) : (
              <Link
                href="/my-properties"
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
              >
                {t("myProperties")}
              </Link>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

type ProfileItemProps = {
  label: string;
  value?: string | null;
  fallback: string;
};

function ProfileItem({
  label,
  value,
  fallback,
}: ProfileItemProps) {
  return (
    <div className="rounded-xl border bg-gray-50 p-5">
      <p className="text-sm font-semibold text-gray-500">
        {label}
      </p>

      <p className="mt-2 text-lg font-semibold break-words text-gray-900">
        {value || fallback}
      </p>
    </div>
  );
}
