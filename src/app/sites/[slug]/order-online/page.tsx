import { OrderBuilder } from "@/components/public/order-builder";
import { getOrderPageData } from "@/lib/data";
import { getLocaleFromSearchParams, publicCopy } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function OrderOnlinePage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const locale = getLocaleFromSearchParams(query);
  const copy = publicCopy[locale].order;
  const pageData = await getOrderPageData(slug);

  if (!pageData) {
    return null;
  }

  const success = query.success === "1";
  const orderNumber = typeof query.order === "string" ? query.order : null;
  const error = typeof query.error === "string" ? query.error : null;
  const errorMessage = error ? decodeURIComponent(error) : null;
  const submitPath = `/sites/${slug}/order-online/submit${
    locale === "en" ? "?lang=en" : ""
  }`;

  return (
    <div className="container-shell space-y-8 py-12">
      <section className="public-panel rounded-[2.2rem] p-6 md:p-8">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-4 section-title text-white">
          {copy.title}
        </h1>
        <p className="mt-4 max-w-3xl section-copy">
          {copy.copy}
        </p>
        {success && orderNumber ? (
          <div className="mt-5 rounded-[1.4rem] border border-emerald-400/20 bg-emerald-400/12 px-4 py-3 text-sm text-emerald-100">
            {copy.success}: {orderNumber}.
          </div>
        ) : null}
        {errorMessage ? (
          <div className="mt-5 rounded-[1.4rem] border border-rose-400/20 bg-rose-400/12 px-4 py-3 text-sm text-rose-100">
            {errorMessage}
          </div>
        ) : null}
      </section>

      <OrderBuilder
        categories={pageData.categories}
        currency={pageData.restaurant.currency}
        locale={locale}
        submitPath={submitPath}
      />
    </div>
  );
}
