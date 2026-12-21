import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Sparkles, Scissors, ShieldCheck, PenTool, MessageCircle, LayoutGrid } from "lucide-react";
import { getStoreConfig } from "@/lib/settings";
import { buildWhatsAppLink } from "@/lib/utils";
import { JsonLd } from "@/components/store/JsonLd";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Notre atelier — Derrière chaque bijou, des mains d'ici | Dollars Bijoux",
  description:
    "Dollars Bijoux dessine, découpe et grave des bijoux personnalisés au Cameroun depuis 2014, avec DB INDUSTRY notre unité de production à Douala.",
  alternates: { canonical: "/a-propos" },
};

const SAVOIR_FAIRE = [
  {
    title: "Bijoux prénom",
    description:
      "Votre prénom découpé dans le métal, en chaîne, bracelet, bague ou boucles.",
    icon: Scissors,
    imageUrl: "/images/demo/cat-chaines.svg",
    imageAlt: "Une chaîne prénom portée",
  },
  {
    title: "Gravure",
    description: "Une date, un mot, un visage ou un symbole, gravé au laser.",
    icon: Sparkles,
    imageUrl: "/images/demo/cat-gourmettes.svg",
    imageAlt: "La gravure en cours",
  },
  {
    title: "Finitions",
    description: "Polissage, assemblage et contrôle à la main avant chaque remise.",
    icon: ShieldCheck,
    imageUrl: "/images/demo/cat-bagues.svg",
    imageAlt: "Des mains qui polissent",
  },
  {
    title: "Création sur mesure",
    description:
      "Un croquis ou une photo suffit. Nous préparons le dessin, vous le validez.",
    icon: PenTool,
    imageUrl: "/images/demo/cat-alliances.svg",
    imageAlt: "Un dessin à côté du bijou fini",
  },
];

const METHODE_STEPS = [
  {
    num: "01",
    title: "Vous racontez.",
    text: "Pour qui, quelle occasion, quel texte ou quel symbole.",
  },
  {
    num: "02",
    title: "Vous validez.",
    text: "Nous vous envoyons le dessin sur WhatsApp.",
  },
  {
    num: "03",
    title: "Nous fabriquons.",
    text: "Découpe, gravure, polissage et contrôle.",
  },
  {
    num: "04",
    title: "Vous recevez.",
    text: "Retrait à la boutique de Yaoundé ou livraison.",
  },
];

export default async function NotreAtelierPage() {
  const storeConfig = await getStoreConfig();
  const whatsappHref = buildWhatsAppLink(
    "Bonjour Dollars Bijoux, j'ai une idée de bijou personnalisé à créer avec votre atelier.",
    storeConfig.whatsappNumber
  );

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Accueil", path: "/" },
          { name: "Notre atelier", path: "/a-propos" },
        ])}
      />

      {/* Hero Section */}
      <section className="bg-[#faf8f5] border-b border-[#f0eee9] py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-[11px] tracking-[0.2em] font-bold text-[#b58b38] uppercase">
                L&rsquo;atelier Dollars Bijoux
              </p>
              <h1 className="font-serif-title text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d1d1f] leading-tight">
                Derrière chaque bijou, des mains d&rsquo;ici
              </h1>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Dollars Bijoux dessine, découpe et grave des bijoux au Cameroun. Vous apportez un
                prénom, une date ou une idée, nous en faisons un bijou qui n&rsquo;existe
                qu&rsquo;une fois. En 2014, tout a commencé à la main. Aujourd&rsquo;hui, DB
                INDUSTRY, notre unité de production à Douala, nous permet de découper et graver
                l&rsquo;acier sur place.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-black hover:bg-neutral-800 text-white text-xs sm:text-sm font-semibold px-5 py-3 rounded-lg transition"
                >
                  <MessageCircle className="w-4 h-4 text-[#d7aa52]" strokeWidth={1.75} />
                  <span>Créer mon bijou</span>
                </a>
                <Link
                  href="/catalogue"
                  className="inline-flex items-center justify-center gap-2 border border-gray-300 hover:border-black bg-white text-gray-900 text-xs sm:text-sm font-medium px-5 py-3 rounded-lg transition"
                >
                  <LayoutGrid className="w-4 h-4" strokeWidth={1.75} />
                  <span>Voir le catalogue</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#e7e2d8] bg-[#1d1d1f] shadow-sm">
                <Image
                  src="/images/coporate.png"
                  alt="L'équipe Dollars Bijoux au travail à l'atelier"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* 3 Key Figures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-10 pt-8 border-t border-[#e9e4db]">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <p className="font-serif-title text-xl font-bold text-[#1d1d1f]">Depuis 2014</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">bijoux personnalisés</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <p className="font-serif-title text-xl font-bold text-[#1d1d1f]">Dès 1 pièce</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">
                une création rien que pour vous
              </p>
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <p className="font-serif-title text-xl font-bold text-[#1d1d1f]">Au Cameroun</p>
              <p className="text-xs sm:text-sm text-gray-600 mt-1">dessin et fabrication</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Savoir-faire Cards */}
      <section className="py-12 sm:py-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#1d1d1f]">
              Ce que nous savons faire
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Quatre savoir-faire au service de votre bijou
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {SAVOIR_FAIRE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-[#faf8f5] border border-gray-200 rounded-xl p-5 flex flex-col"
                >
                  <div className="bg-white border border-gray-100 rounded-lg aspect-[4/3] mb-4 flex items-center justify-center p-4 overflow-hidden">
                    <Image
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      width={240}
                      height={180}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className="w-4 h-4 text-[#b58b38] shrink-0" strokeWidth={1.75} />
                    <h3 className="font-serif-title text-base font-bold text-gray-900">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4-Step Method */}
      <section className="py-12 sm:py-16 bg-[#faf8f5] border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 sm:mb-10">
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-[#1d1d1f]">
              Comment naît votre bijou
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Quatre étapes, et rien n&rsquo;est lancé sans votre accord
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {METHODE_STEPS.map((step) => (
              <div
                key={step.num}
                className="bg-white border border-gray-200 rounded-xl p-5 space-y-2"
              >
                <span className="inline-block text-[11px] font-bold tracking-[0.2em] text-[#b58b38]">
                  {step.num}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-gray-900">{step.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Block */}
      <section className="py-12 sm:py-16 bg-[#1d1d1f] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <h2 className="font-serif-title text-2xl sm:text-3xl font-bold text-white">
            Une idée de bijou en tête ?
          </h2>
          <p className="text-sm sm:text-base text-neutral-300 max-w-xl mx-auto leading-relaxed">
            Envoyez-la-nous, même au brouillon. Nous revenons vers vous avec un dessin, un prix et
            un délai.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#d7aa52] hover:bg-[#c59a3f] text-black text-xs sm:text-sm font-semibold px-6 py-3 rounded-lg transition"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
              <span>Écrire sur WhatsApp</span>
            </a>
            <Link
              href="/catalogue"
              className="inline-flex items-center justify-center gap-2 border border-neutral-600 hover:border-[#d7aa52] text-white hover:text-[#d7aa52] text-xs sm:text-sm font-medium px-6 py-3 rounded-lg transition"
            >
              <span>Voir nos créations</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
