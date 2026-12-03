import Link from "next/link";
import Image from "next/image";

export interface CategoryCardData {
  id: string;
  name: string;
  slug: string;
  imageUrl: string;
}

export function CategoryCard({ category }: { category: CategoryCardData }) {
  return (
    <Link
      href={`/categories/${category.slug}`}
      className="category-card flex items-center justify-between bg-white border border-gray-200 rounded-xl px-3 py-2.5 sm:px-5 sm:py-4 shadow-sm hover:border-gray-400 group gap-2 sm:gap-3"
    >
      <span className="text-xs sm:text-lg lg:text-xl font-bold tracking-tight text-gray-900 leading-tight line-clamp-2">
        {category.name}
      </span>
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <Image
          src={category.imageUrl}
          alt={category.name}
          width={56}
          height={48}
          className="w-9 h-9 sm:w-14 sm:h-12 object-contain rounded group-hover:scale-105 transition-transform duration-300"
        />
        <div className="hidden sm:block h-6 w-px bg-gray-200" />
        <span className="text-gray-400 group-hover:text-black group-hover:translate-x-0.5 sm:group-hover:translate-x-1 transition text-sm sm:text-lg">
          →
        </span>
      </div>
    </Link>
  );
}
