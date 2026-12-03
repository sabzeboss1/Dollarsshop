import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = getSiteUrl();

  const products = await prisma.product.findMany({
    where: { isPublished: true },
    orderBy: { updatedAt: "desc" },
    include: {
      category: { select: { name: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  const itemsXml = products
    .map((p) => {
      const productUrl = `${baseUrl}/bijoux/${p.slug}`;
      // Google Merchant Center prefers raster images (.jpg, .png, .webp) over .svg
      const rasterImg = p.images.find((img) => !img.url.toLowerCase().endsWith(".svg"));
      const rawImg = rasterImg?.url || "/images/logo.png";
      const imageUrl = rawImg.startsWith("http") ? rawImg : `${baseUrl}${rawImg}`;
      const availability = p.stockQty > 0 ? "in_stock" : "out_of_stock";

      return `    <item>
      <g:id>${escapeXml(p.sku)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(p.shortDesc || p.description.slice(0, 450))}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageUrl)}</g:image_link>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${p.priceXaf} XAF</g:price>
      <g:brand>${escapeXml(SITE_NAME)}</g:brand>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>Apparel &amp; Accessories &gt; Jewelry</g:google_product_category>
      <g:product_type>${escapeXml(p.category.name)}</g:product_type>
      <g:material>${escapeXml(p.material)}</g:material>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
${itemsXml}
  </channel>
</rss>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=900, stale-while-revalidate=3600",
    },
  });
}
