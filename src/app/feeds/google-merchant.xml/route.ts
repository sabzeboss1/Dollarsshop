import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/utils";
import { getStoreConfig } from "@/lib/settings";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { resolveProductionDays } from "@/server/modules/delivery/delivery.service";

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

  const [products, config] = await Promise.all([
    prisma.product.findMany({
      where: { isPublished: true },
      orderBy: { updatedAt: "desc" },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    getStoreConfig(),
  ]);

  const itemsXml = products
    .map((p) => {
      const productUrl = `${baseUrl}/bijoux/${p.slug}`;
      const rasterImg = p.images.find((img) => !img.url.toLowerCase().endsWith(".svg"));
      const rawImg = rasterImg?.url || "/images/logo.png";
      const imageUrl = rawImg.startsWith("http") ? rawImg : `${baseUrl}${rawImg}`;
      const availability = p.stockQty > 0 ? "in_stock" : "out_of_stock";
      const timing = resolveProductionDays(
        {
          fabricationType: p.fabricationType,
          productionMinDays: p.productionMinDays,
          productionMaxDays: p.productionMaxDays,
          engravingExtraDays: p.engravingExtraDays,
        },
        config
      );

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
      <g:min_handling_time>${timing.min}</g:min_handling_time>
      <g:max_handling_time>${timing.max}</g:max_handling_time>
      <g:shipping>
        <g:country>CM</g:country>
        <g:service>Livraison Express</g:service>
        <g:price>${config.defaultDeliveryFeeXaf} XAF</g:price>
      </g:shipping>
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
