
"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";

import Header from "../components/Header";
import { supabase } from "../lib/supabase";

type Property = {
  id: number;
  title: string;
  price: number;
  city: string;
  neighborhood: string;
  property_type: string;
  transaction_type: string;
  status: string;
  image_urls: string[] | null;
  created_at: string;
};

type ErrorKey =
  | "loadError"
  | "signInRequired"
  | "deleteError"
  | "";

export default function MyPropertiesPage() {
  const router = useRouter();
  const t = useTranslations("MyProperties");
  const locale = useLocale();

  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<ErrorKey>("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const deletionInProgress = useRef(false);

  useEffect(() => {
    async function loadProperties() {
      setLoading(true);
      setErrorMessage("");

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          router.replace("/login");
          return;
        }

        const { data, error } = await supabase
          .from("properties")
          .select("*")
          .eq("owner_id", user.id)
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        setProperties(data ?? []);
      } catch (error) {
        console.error("Load properties error:", error);
        setErrorMessage("loadError");
      } finally {
        setLoading(false);
      }
    }

    loadProperties();
  }, [router]);

  function getStatusLabel(status: string) {
    switch (status) {
      case "pending":
        return t("pending");
      case "approved":
        return t("approved");
      case "rejected":
        return t("rejected");
      default:
        return status;
    }
  }

  async function handleDelete(property: Property) {
    if (deletionInProgress.current) return;

    const confirmed = window.confirm(
      t("deleteConfirmation")
    );

    if (!confirmed) return;

    deletionInProgress.current = true;
    setDeletingId(property.id);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setErrorMessage("signInRequired");
        return;
      }

      // Convert public image URLs into Storage file paths
      const imagePaths =
        property.image_urls
          ?.map((url) => {
            const marker =
              "/storage/v1/object/public/property-images/";

            const markerIndex = url.indexOf(marker);

            if (markerIndex === -1) {
              return null;
            }

            return url.substring(
              markerIndex + marker.length
            );
          })
          .filter(
            (path): path is string => path !== null
          ) ?? [];

      // Delete images from Supabase Storage
      if (imagePaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("property-images")
          .remove(imagePaths);

        if (storageError) {
          throw storageError;
        }
      }

      // Delete the property from the database
      const { data: deletedProperty, error: deleteError } =
        await supabase
          .from("properties")
          .delete()
          .eq("id", property.id)
          .eq("owner_id", user.id)
          .select("id")
          .maybeSingle();

      if (deleteError) {
        throw deleteError;
      }

      if (!deletedProperty) {
        throw new Error("No property was deleted.");
      }

      // Remove the card from the screen
      setProperties((currentProperties) =>
        currentProperties.filter(
          (currentProperty) =>
            currentProperty.id !== property.id
        )
      );
    } catch (error) {
      console.error("Delete property error:", error);
      setErrorMessage("deleteError");
    } finally {
      setDeletingId(null);
      deletionInProgress.current = false;
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t("title")}
            </h1>

            <p className="mt-2 text-gray-600">
              {t("description")}
            </p>
          </div>

          <Link
            href="/list-property"
            className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
          >
            {t("addProperty")}
          </Link>
        </div>

        {loading && (
          <p className="mt-10 text-gray-600">
            {t("loading")}
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-8 rounded-lg bg-red-50 p-4 text-red-700"
          >
            {t(errorMessage)}
          </div>
        )}

        {!loading &&
          !errorMessage &&
          properties.length === 0 && (
            <div className="mt-10 rounded-2xl border bg-white p-10 text-center">
              <h2 className="text-xl font-bold text-gray-900">
                {t("emptyTitle")}
              </h2>

              <p className="mt-2 text-gray-600">
                {t("emptyDescription")}
              </p>

              <Link
                href="/list-property"
                className="mt-6 inline-block rounded-lg bg-green-700 px-6 py-3 font-semibold text-white"
              >
                {t("listProperty")}
              </Link>
            </div>
          )}

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-2xl border bg-white shadow-sm"
            >
              <div className="relative h-52">
                <Image
                  src={
                    property.image_urls?.[0] ||
                    "/images/villa-ouaga-1.jpg"
                  }
                  alt={property.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />

                <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold shadow">
                  {getStatusLabel(property.status)}
                </span>
              </div>

              <div className="p-5">
                <h2 className="text-xl font-bold text-gray-900">
                  {property.title}
                </h2>

                <p className="mt-2 text-gray-600">
                  {property.neighborhood}, {property.city}
                </p>

                <p className="mt-3 text-xl font-bold text-green-700">
                  {Number(property.price).toLocaleString(
                    locale
                  )}{" "}
                  FCFA
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2">
                  <Link
                    href={`/properties/${property.id}`}
                    className="rounded-lg border border-green-700 px-2 py-3 text-center text-sm font-semibold text-green-700 hover:bg-green-50"
                  >
                    {t("view")}
                  </Link>

                  <Link
                    href={`/my-properties/${property.id}/edit`}
                    className="rounded-lg bg-green-700 px-2 py-3 text-center text-sm font-semibold text-white hover:bg-green-800"
                  >
                    {t("edit")}
                  </Link>

                  <button
                    type="button"
                    disabled={deletingId !== null}
                    onClick={() => handleDelete(property)}
                    className="wrap-break-word rounded-lg border border-red-600 px-2 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === property.id
                      ? t("deleting")
                      : t("delete")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
