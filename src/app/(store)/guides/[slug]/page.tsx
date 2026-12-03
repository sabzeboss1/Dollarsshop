import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { EDITORIAL_GUIDES, getGuideBySlug } from "@/lib/guides";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd, SITE_NAME } from "@/lib/seo";
import { getSiteUrl } from "@/lib/utils";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return EDITORIAL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: "Guide introuvable" };

  return {
    title: guide.seoTitle,
    description: guide.excerpt,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
    openGraph: {
      type: "article",
      title: guide.seoTitle,
      description: guide.excerpt,
      url: `/guides/${guide.slug}`,
    },
  };
}

export default async function GuideDetailPage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const baseUrl = getSiteUrl();
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.excerpt,
    datePublished: guide.publishedAt,
    author: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/images/logo.png`,
      },
    },
    mainEntityOfPage: `${baseUrl}/guides/${guide.slug}`,
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Guides & Conseils Atelier", path: "/guides" },
          { name: guide.title, path: `/guides/${guide.slug}` },
        ])}
      />

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-8">
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-black transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour aux guides de l&apos;atelier</span>
        </Link>

        <header className="space-y-3 border-b border-gray-200 pb-6">
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#b58b38]">
            <span>{guide.categoryLabel}</span>
            <span className="text-gray-300">•</span>
            <span className="inline-flex items-center gap-1 text-gray-500 font-medium normal-case tracking-normal">
              <Clock className="w-3.5 h-3.5" />
              Lecture {guide.readingTime}
            </span>
          </div>
          <h1 className="font-serif-title text-2xl sm:text-4xl font-bold text-gray-900 leading-tight">
            {guide.title}
          </h1>
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{guide.excerpt}</p>
        </header>

        <div className="space-y-8">
          {guide.sections.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="font-serif-title text-xl font-bold text-gray-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-sm text-gray-700 leading-relaxed">
                  {p}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="bg-[#faf8f5] border border-gray-200 rounded-xl p-4 space-y-2 text-xs text-gray-800">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#c59a3f] mt-1.5 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="bg-[#141414] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 border border-neutral-800">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d7aa52]">
              ATELIER DOLLARS BIJOUX — DB INDUSTRIE
            </p>
            <p className="font-serif-title text-lg font-bold">
              Prêt à configurer votre création sur mesure ?
            </p>
          </div>
          <Link
            href={guide.ctaHref}
            className="inline-flex items-center justify-center gap-2 bg-[#c59a3f] hover:bg-[#b58b38] text-black text-xs font-bold px-5 py-3 rounded-lg transition shrink-0"
          >
            <span>{guide.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </article>
    </>
  );
}
