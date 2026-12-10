
import Image from "next/image";
import Link from "next/link";
import { getTranslations, getLocale } from "next-intl/server";
import { supabase } from "./lib/supabase";
import Header from "./components/Header";
import FavoriteButton from "./components/FavoriteButton";

type SupabaseProperty = {
  id: number;
  title: string;
  price: number;
  city: string;
  neighborhood: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image_urls: string[] | null;
  status: string;
};

export default async function Home() {
  const t = await getTranslations("Home");
  const locale = await getLocale();

  const { data: supabaseProperties, error } = await supabase
    .from("properties")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error loading properties:", error);
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero section */}
      <section className="bg-green-900 px-6 py-24 text-white">
        <div className="mx-auto max-w-5xl text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-yellow-400">
            {t("eyebrow")}
          </p>

          <h2 className="text-4xl font-bold md:text-6xl">
            {t("title")}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-green-100">
            {t("subtitle")}
          </p>

          {/* Property search form */}
          <form
            action="/search"
            method="GET"
            className="mx-auto mt-10 max-w-4xl rounded-2xl bg-white p-5 text-left shadow-xl"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  {t("buyOrRent")}
                </span>

                <select
                  name="type"
                  defaultValue=""
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900"
                >
                  <option value="">
                    {t("allListings")}
                  </option>
                  <option value="sale">
                    {t("buy")}
                  </option>
                  <option value="rent">
                    {t("rent")}
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  {t("cityOrNeighborhood")}
                </span>

                <input
                  type="text"
                  name="location"
                  placeholder={t("locationPlaceholder")}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900 placeholder:text-gray-500"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  {t("propertyType")}
                </span>

                <select
                  name="propertyType"
                  defaultValue=""
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900"
                >
                  <option value="">
                    {t("allPropertyTypes")}
                  </option>
                  <option value="villa">
                    {t("villa")}
                  </option>
                  <option value="apartment">
                    {t("apartment")}
                  </option>
                  <option value="land">
                    {t("land")}
                  </option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  {t("minimumBedrooms")}
                </span>

                <select
                  name="bedrooms"
                  defaultValue=""
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-900"
                >
                  <option value="">
                    {t("anyBedrooms")}
                  </option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </label>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="rounded-lg bg-green-700 px-6 py-3 font-bold text-white hover:bg-green-800"
              >
                {t("searchProperties")}
              </button>

              <Link
                href="/search"
                className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
              >
                {t("advancedFilters")} →
              </Link>
            </div>
          </form>
        </div>
      </section>

      {/* Featured properties */}
      <section
        id="properties"
        className="mx-auto max-w-7xl scroll-mt-24 px-6 py-14"
      >
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {t("featured")}
          </h2>

          <p className="mt-2 text-gray-600">
            {t("featuredDescription")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {supabaseProperties?.map(
            (property: SupabaseProperty) => (
              <Link
                key={property.id}
                href={`/properties/${property.id}`}
                className="block"
              >
                <article className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="relative h-56 w-full">
                    <Image
                      src={
                        property.image_urls?.[0] ||
                        "/images/villa-ouaga-1.jpg"
                      }
                      alt={property.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      loading="eager"
                      className="object-cover"
                    />

                    <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-sm font-semibold text-gray-900 shadow">
                      {t("featuredBadge")}
                    </span>

                    <div className="absolute right-3 top-3">
                      <FavoriteButton
                        propertyId={property.id}
                      />
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-bold text-gray-900">
                        {Number(property.price).toLocaleString(
                          locale === "fr" ? "fr-FR" : "en-US"
                        )}{" "}
                        FCFA
                      </h3>

                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                        {t("approved")}
                      </span>
                    </div>

                    <p className="mt-3 font-semibold text-gray-800">
                      {property.title}
                    </p>

                    <p className="mt-1 text-sm text-gray-600">
                      {property.bedrooms} {t("bedrooms")} •{" "}
                      {property.bathrooms} {t("bathrooms")} •{" "}
                      {property.area} m²
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      {property.neighborhood}, {property.city}
                    </p>

                    <div className="mt-5 w-full rounded-lg border border-green-700 px-4 py-3 text-center font-semibold text-green-700 transition hover:bg-green-700 hover:text-white">
                      {t("viewProperty")}
                    </div>
                  </div>
                </article>
              </Link>
            )
          )}
        </div>
      </section>

      {/* FasoHome Diaspora section */}
      <section
        id="diaspora"
        className="bg-green-900 px-6 py-16 text-white"
      >
        <div className="mx-auto max-w-7xl">
          <p className="font-semibold uppercase tracking-widest text-yellow-400">
            {t("diasporaLabel")}
          </p>

          <h2 className="mt-3 text-3xl font-bold md:text-4xl">
            {t("diasporaTitle")}
          </h2>

          <p className="mt-5 max-w-2xl leading-7 text-green-100">
            {t("diasporaDescription")}
          </p>

          <Link
            href="/diaspora"
            className="mt-7 inline-block rounded-lg bg-yellow-500 px-6 py-3 font-bold text-gray-950 hover:bg-yellow-400"
          >
            {t("exploreDiaspora")}
          </Link>
        </div>
      </section>
    </main>
  );
}
