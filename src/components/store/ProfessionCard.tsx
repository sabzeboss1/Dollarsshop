import Link from "next/link";
import Image from "next/image";

export interface ProfessionCardData {
  id: string;
  name: string;
  slug: string;
  badgeLabel: string;
  description: string;
  imageUrl: string;
}

export function ProfessionCard({ profession }: { profession: ProfessionCardData }) {
  return (
    <article className="product-card bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col p-2.5 sm:p-4 shadow-sm group hover:border-gray-400 transition">
      <Link
        href={`/metiers/${profession.slug}`}
        className="relative bg-gray-50 rounded-lg aspect-square mb-2.5 sm:mb-4 flex items-center justify-center p-1.5 sm:p-2 overflow-hidden"
      >
        <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 z-10 bg-white/95 border border-gray-200 text-[8px] sm:text-[9px] font-bold text-[#b58b38] uppercase px-1.5 py-0.5 rounded line-clamp-1 max-w-[90%]">
          {profession.badgeLabel}
        </span>
        <Image
          src={profession.imageUrl}
          alt={profession.name}
          width={400}
          height={400}
          className="object-cover w-full h-full rounded group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      <div className="flex-grow flex flex-col">
        <Link href={`/metiers/${profession.slug}`}>
          <h3 className="font-serif-title text-xs sm:text-base lg:text-lg font-bold text-gray-900 group-hover:text-[#b58b38] transition-colors mb-1 sm:mb-1.5 leading-snug">
            {profession.name}
          </h3>
        </Link>
        <p className="text-[11px] sm:text-xs text-gray-600 font-normal leading-relaxed mb-2.5 sm:mb-4 flex-grow line-clamp-2 sm:line-clamp-none">
          {profession.description}
        </p>
        <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between">
          <Link
            href={`/metiers/${profession.slug}`}
            className="text-[11px] sm:text-xs font-semibold text-gray-900 group-hover:text-[#b58b38] inline-flex items-center gap-1 sm:gap-1.5 transition-colors"
          >
            <span className="sm:hidden">Découvrir</span>
            <span className="hidden sm:inline">Découvrir la collection</span>
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
