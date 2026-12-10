"use client";
import { supabase } from "../lib/supabase";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "../components/Header";




export default function ListPropertyPage() {
  const t = useTranslations("ListProperty");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
const [errorMessage, setErrorMessage] = useState<"" | "signInRequired" | "submissionError">("");

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setSubmitting(true);
  setErrorMessage("");

  const form = event.currentTarget;
  const formData = new FormData(form);

  // 1. Get the logged-in user FIRST
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    setErrorMessage("signInRequired");
    setSubmitting(false);
    return;
  }

  try {
    // 2. Upload property images
    const imageFiles = formData
      .getAll("images")
      .filter(
        (item): item is File =>
          item instanceof File && item.size > 0
      );

    const imageUrls: string[] = [];

    for (const file of imageFiles) {
      const fileExtension = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExtension}`;
      const filePath = `properties/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("property-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from("property-images")
        .getPublicUrl(filePath);

      imageUrls.push(publicUrlData.publicUrl);
    }

    // 3. Now user.id is available here
    const propertyData = {
      owner_id: user.id,

      title: formData.get("title") as string,
      transaction_type:
        formData.get("transactionType") as string,
      property_type:
        formData.get("propertyType") as string,
      price: Number(formData.get("price")),

      city: formData.get("city") as string,
      neighborhood:
        formData.get("neighborhood") as string,
      sector:
        (formData.get("sector") as string) || null,
      landmark:
        (formData.get("landmark") as string) || null,

      bedrooms: Number(
        formData.get("bedrooms") || 0
      ),
      bathrooms: Number(
        formData.get("bathrooms") || 0
      ),
      area: Number(formData.get("area")),

      description:
        formData.get("description") as string,

      has_water:
        formData.get("hasWater") === "on",
      has_electricity:
        formData.get("hasElectricity") === "on",
      has_solar:
        formData.get("hasSolar") === "on",
      has_parking:
        formData.get("hasParking") === "on",
      has_fence:
        formData.get("hasFence") === "on",
      paved_road_access:
        formData.get("pavedRoadAccess") === "on",

      phone_number:
        formData.get("phoneNumber") as string,
      whatsapp_number:
        (formData.get("whatsappNumber") as string) ||
        null,

      image_urls: imageUrls,
      status: "pending",
    };

    const { error: insertError } = await supabase
      .from("properties")
      .insert(propertyData);

    if (insertError) {
      throw insertError;
    }

    form.reset();
    setSubmitted(true);
  } catch (error) {
    console.error(error);

    setErrorMessage("submissionError");
  } finally {
    setSubmitting(false);
  }
}

  if (submitted) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
        <div className="w-full max-w-xl rounded-2xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
            ✓
          </div>

          <h1 className="mt-6 text-3xl font-bold text-gray-900">
            {t("successTitle")}
          </h1>

          <p className="mt-4 leading-7 text-gray-600">
            {t("successDescription")}
          </p>

         <p className="mt-2 text-sm text-gray-500">
  {t("reviewNotice")}
</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="rounded-lg bg-green-700 px-6 py-3 font-bold text-white hover:bg-green-800"
            >
              {t("submitAnother")}
            </button>

            <Link
              href="/"
              className="rounded-lg border border-gray-300 px-6 py-3 font-bold text-gray-700 hover:bg-gray-50"
            >
              {t("returnHome")}
            </Link>
          </div>
        </div>
      </main>
    );

    
  }

  return (
    <main className="min-h-screen bg-gray-100">
     <Header />

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-green-700">
            {t("eyebrow")}
          </p>

          <h1 className="mt-3 text-4xl font-bold text-gray-900">
            {t("title")}
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-gray-600">
            {t("description")}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-6 shadow-sm md:p-10"
        >
          <FormSection
            number="1"
            title={t("basicInformation")}
            description={t("basicInformationDescription")}
          >
            <div className="grid gap-6 md:grid-cols-2">
              <FormField label={t("propertyTitle")}>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder={t("propertyTitlePlaceholder")}
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("listingType")}>
                <select name="transactionType" required className={inputStyles}>
                  <option value="">{t("selectOption")}</option>
                  <option value="sale">{t("forSale")}</option>
                  <option value="rent">{t("forRent")}</option>
                </select>
              </FormField>

              <FormField label={t("propertyType")}>
                <select name="propertyType" required className={inputStyles}>
                  <option value="">{t("selectPropertyType")}</option>
                  <option value="villa">{t("villa")}</option>
                  <option value="apartment">{t("apartment")}</option>
                  <option value="studio">{t("studio")}</option>
                  <option value="duplex">{t("duplex")}</option>
                  <option value="house">{t("house")}</option>
                  <option value="land">{t("land")}</option>
                  <option value="shop">{t("shop")}</option>
                  <option value="office">{t("office")}</option>
                  <option value="warehouse">{t("warehouse")}</option>
                </select>
              </FormField>

              <FormField label={t("price")}>
                <input
                  type="number"
                  name="price"
                  min="0"
                  required
                  placeholder={t("pricePlaceholder")}
                  className={inputStyles}
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            number="2"
            title={t("location")}
            description={t("locationDescription")}
          >
            <div className="grid gap-6 md:grid-cols-2">
              <FormField label={t("city")}>
                <select name="city" required className={inputStyles}>
                  <option value="">{t("selectCity")}</option>
                  <option value="Ouagadougou">Ouagadougou</option>
                  <option value="Bobo-Dioulasso">Bobo-Dioulasso</option>
                  <option value="Koudougou">Koudougou</option>
                  <option value="Banfora">Banfora</option>
                  <option value="Ouahigouya">Ouahigouya</option>
                  <option value="Kaya">Kaya</option>
                  <option value="other">{t("otherCity")}</option>
                </select>
              </FormField>

              <FormField label={t("neighborhood")}>
                <input
                  type="text"
                  name="neighborhood"
                  required
                  placeholder={t("neighborhoodPlaceholder")}
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("sector")}>
                <input
                  type="text"
                  name="sector"
                  placeholder={t("sectorPlaceholder")}
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("landmark")}>
                <input
                  type="text"
                  name="landmark"
                  placeholder={t("landmarkPlaceholder")}
                  className={inputStyles}
                />
              </FormField>
            </div>
          </FormSection>

          <FormSection
            number="3"
            title={t("propertyDetails")}
            description={t("propertyDetailsDescription")}
          >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label={t("bedrooms")}>
                <input
                  type="number"
                  name="bedrooms"
                  min="0"
                  defaultValue="0"
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("bathrooms")}>
                <input
                  type="number"
                  name="bathrooms"
                  min="0"
                  defaultValue="0"
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("area")}>
                <input
                  type="number"
                  name="area"
                  min="0"
                  required
                  placeholder={t("areaPlaceholder")}
                  className={inputStyles}
                />
              </FormField>
            </div>

            <FormField label={t("propertyDescription")}>
              <textarea
                name="description"
                required
                rows={6}
                placeholder={t("propertyDescriptionPlaceholder")}
                className={inputStyles}
              />
            </FormField>
          </FormSection>

          <FormSection
            number="4"
            title={t("features")}
            description={t("featuresDescription")}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <CheckboxField name="hasWater" label={t("runningWater")} />
              <CheckboxField name="hasElectricity" label={t("electricity")} />
              <CheckboxField name="hasSolar" label={t("solar")} />
              <CheckboxField name="hasParking" label={t("parking")} />
              <CheckboxField name="hasFence" label={t("fence")} />
              <CheckboxField
                name="pavedRoadAccess"
                label={t("pavedRoad")}
              />
            </div>
          </FormSection>

          <FormSection
            number="5"
            title={t("picturesAndContact")}
            description={t("picturesAndContactDescription")}
          >
            <FormField label={t("propertyPictures")}>
              <input
                type="file"
                name="images"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="block w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-green-700 file:px-4 file:py-3 file:font-semibold file:text-white hover:file:bg-green-800"
              />

              <p className="mt-2 text-sm text-gray-500">
                {t("picturesNotice")}
              </p>
            </FormField>

            <div className="grid gap-6 md:grid-cols-2">
              <FormField label={t("phoneNumber")}>
                <input
                  type="tel"
                  name="phoneNumber"
                  required
                  placeholder="+226 70 00 00 00"
                  className={inputStyles}
                />
              </FormField>

              <FormField label={t("whatsappNumber")}>
                <input
                  type="tel"
                  name="whatsappNumber"
                  placeholder="+226 70 00 00 00"
                  className={inputStyles}
                />
              </FormField>
            </div>
          </FormSection>

          <div className="mt-10 rounded-xl bg-yellow-50 p-5 text-sm leading-6 text-yellow-900">
            {t("agreement")}
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Link
              href="/"
              className="rounded-lg border border-gray-300 px-6 py-4 text-center font-bold text-gray-700 hover:bg-gray-50"
            >
              {t("cancel")}
            </Link>

            {errorMessage && (
  <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm font-medium text-red-700">
    {t(errorMessage)}
  </div>
)}

            <button
  type="submit"
  disabled={submitting}
  className="rounded-lg bg-green-700 px-8 py-4 font-bold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
>
  {submitting ? t("submitting") : t("submit")}
</button>
          </div>
        </form>
      </section>
    </main>
  );
}

const inputStyles =
  "mt-2 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100";

type FormFieldProps = {
  label: string;
  children: React.ReactNode;
};

function FormField({ label, children }: FormFieldProps) {
  return (
    <label className="block font-semibold text-gray-700">
      {label}
      {children}
    </label>
  );
}

type FormSectionProps = {
  number: string;
  title: string;
  description: string;
  children: React.ReactNode;
};

function FormSection({
  number,
  title,
  description,
  children,
}: FormSectionProps) {
  return (
    <section className="border-b border-gray-200 py-8 first:pt-0 last:border-b-0">
      <div className="mb-6 flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-green-700">
          {number}
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
      </div>

      <div className="space-y-6">{children}</div>
    </section>
  );
}

type CheckboxFieldProps = {
  name: string;
  label: string;
};

function CheckboxField({ name, label }: CheckboxFieldProps) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-4 font-medium text-gray-700 hover:border-green-600">
      <input
        type="checkbox"
        name={name}
        className="h-5 w-5 accent-green-700"
      />

      {label}
    </label>
  );
}