import type { Metadata } from "next";
import { headers } from "next/headers";
import { getPortfolio } from "@/lib/content";
import { siteOrigin, isConfigured } from "@/lib/env";
import { PortfolioView } from "@/components/portfolio/portfolio";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const p = await getPortfolio();
  return {
    metadataBase: new URL(siteOrigin()),
    title: p.seo.title,
    description: p.seo.description,
    alternates: { canonical: "/" },
    openGraph: {
      title: p.seo.title,
      description: p.seo.description,
      type: "website",
      url: "/",
      ...(p.profile.image ? { images: [p.profile.image] } : {}),
    },
    twitter: { card: "summary_large_image", title: p.seo.title, description: p.seo.description },
  };
}
export default async function Home() {
  const content = await getPortfolio();
  const nonce = (await headers()).get("x-nonce") || undefined;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: content.profile.name,
    url: siteOrigin(),
    description: content.seo.description,
    sameAs: [content.contact.github, content.contact.linkedin, content.contact.facebook].filter(
      Boolean,
    ),
  };
  return (
    <>
      <script
        nonce={nonce}
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <PortfolioView content={content} messagesEnabled={isConfigured()} />
    </>
  );
}
