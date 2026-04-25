import Link from "next/link";
import { SubmitButton } from "@/components/ui/submit-button";
import { getReservationPageData } from "@/lib/data";
import {
  formatDateTimeLocalized,
  getLocaleFromSearchParams,
  publicCopy,
  translateContent,
  withLocale,
} from "@/lib/i18n";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ReservationPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const locale = getLocaleFromSearchParams(query);
  const copy = publicCopy[locale].reservation;
  const pageData = await getReservationPageData(slug);

  if (!pageData) {
    return null;
  }

  const success = query.success === "1";
  const error = typeof query.error === "string" ? query.error : null;
  const errorMessage = error ? decodeURIComponent(error) : null;
  const submitPath = `/sites/${slug}/reservation/submit${
    locale === "en" ? "?lang=en" : ""
  }`;

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="grid gap-8 lg:grid-cols-[0.88fr_1.12fr]">
        <div className="space-y-5">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="section-title text-white">
            {copy.title}
          </h1>
          <p className="section-copy">
            {copy.copy}
          </p>
          <div className="public-panel rounded-[1.8rem] p-5">
            <p className="text-sm leading-7 text-white/65">
              {copy.leadTime}: {pageData.restaurant.reservationLeadTimeHours}{" "}
              {copy.leadTimeSuffix}
            </p>
          </div>
        </div>

        <div className="public-panel rounded-[2rem] p-6">
          {success ? (
            <div className="mb-4 rounded-[1.2rem] border border-emerald-400/20 bg-emerald-400/12 px-4 py-3 text-sm text-emerald-100">
              {copy.success}
            </div>
          ) : null}
          {errorMessage ? (
            <div className="mb-4 rounded-[1.2rem] border border-rose-400/20 bg-rose-400/12 px-4 py-3 text-sm text-rose-100">
              {errorMessage}
            </div>
          ) : null}

          <form
            action={submitPath}
            className="grid gap-4"
            id="reservation-form"
            method="post"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <input className="field" name="guestName" placeholder={copy.guestName} />
              <input className="field" name="guestPhone" placeholder={copy.phone} />
              <input
                className="field md:col-span-2"
                name="guestEmail"
                placeholder={copy.email}
                type="email"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="field"
                name="reservationAt"
                type="datetime-local"
              />
              <input
                className="field"
                name="partySize"
                type="number"
                min="1"
                max="20"
                placeholder={copy.partySize}
              />
            </div>
            <input
              className="field"
              name="seatingPreference"
              placeholder={copy.seating}
            />
            <textarea
              className="textarea"
              name="notes"
              placeholder={copy.notes}
            />
            <SubmitButton
              className="w-full"
              label={copy.submit}
              pendingLabel={copy.pending}
            />
          </form>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="public-panel rounded-[2rem] p-6">
          <p className="eyebrow">{copy.upcomingEvents}</p>
          <div className="mt-5 space-y-4">
            {pageData.upcomingEvents.map((event) => (
              <Link
                key={event.id}
                href={withLocale(`/events/${event.slug}`, locale)}
                className="block rounded-[1.5rem] border border-white/8 bg-white/4 p-5 transition hover:border-[rgba(235,187,122,0.28)]"
              >
                <h2 className="font-serif text-3xl text-white">
                  {translateContent(event.title, locale)}
                </h2>
                <p className="mt-3 text-sm leading-7 text-white/62">
                  {translateContent(event.excerpt, locale)}
                </p>
                <p className="mt-4 text-xs uppercase tracking-[0.22em] text-white/35">
                  {formatDateTimeLocalized(event.startsAt, locale)}
                </p>
              </Link>
            ))}
          </div>
        </div>

        <div className="public-panel rounded-[2rem] p-6">
          <p className="eyebrow">{copy.serviceHours}</p>
          <div className="mt-5 space-y-3 text-sm text-white/68">
            {pageData.hours.map((entry) => (
              <div key={entry.day} className="flex items-center justify-between gap-4">
                <span>{translateContent(entry.day, locale)}</span>
                <span>
                  {entry.open} - {entry.close}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
