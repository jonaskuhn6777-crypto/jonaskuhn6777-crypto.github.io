import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentDetailView } from "@/components/DocumentDetailView";
import {
  getInitialSeedArticles,
  getSeedArticleByDocId,
} from "@/lib/articles-data";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  getSiteUrl,
} from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getInitialSeedArticles().map((article) => ({
    docId: article.docId,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ docId: string }>;
}): Promise<Metadata> {
  const { docId: rawDocId } = await params;
  const docId = decodeURIComponent(rawDocId);
  const article = getSeedArticleByDocId(docId);

  if (!article) {
    return {
      title: "Dokument nicht gefunden",
      robots: { index: false, follow: false },
    };
  }

  const siteUrl = getSiteUrl();
  const encodedId = encodeURIComponent(article.docId);
  const canonicalPath = `/dokument/${encodedId}/`;

  return {
    title: `${article.title} (${article.docId})`,
    description: article.summary,
    keywords: [article.docId, "Jonas Kûhn", article.category, ...article.tags],
    alternates: {
      canonical: canonicalPath,
      types: {
        "text/markdown": `${siteUrl}/raw/${encodedId}.md`,
      },
    },
    openGraph: {
      type: "article",
      locale: "de_DE",
      url: `${siteUrl}${canonicalPath}`,
      title: `${article.title} — ${article.docId}`,
      description: article.summary,
      publishedTime: article.createdAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      section: article.category,
      tags: article.tags,
      images: [
        {
          url: "/brand/idf-logo-full.jpg",
          width: 1024,
          height: 576,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${article.title} (${article.docId})`,
      description: article.summary,
      images: ["/brand/idf-logo-full.jpg"],
    },
  };
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ docId: string }>;
}) {
  const { docId: rawDocId } = await params;
  const docId = decodeURIComponent(rawDocId);
  const article = getSeedArticleByDocId(docId);

  if (!article) {
    notFound();
  }

  const related = getInitialSeedArticles()
    .filter((item) => item.docId !== article.docId)
    .slice(0, 3);

  const siteUrl = getSiteUrl();
  const encodedId = encodeURIComponent(article.docId);
  const docUrl = `${siteUrl}/dokument/${encodedId}/`;

  const articleJsonLd = buildArticleJsonLd(siteUrl, article);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Aktenverzeichnis", url: `${siteUrl}/` },
    {
      name: article.category,
      url: `${siteUrl}/?category=${encodeURIComponent(article.category)}`,
    },
    { name: article.docId, url: docUrl },
  ]);

  return (
    <>
      <link
        rel="alternate"
        type="text/markdown"
        href={`/raw/${encodedId}.md`}
        title="Markdown-Version für KI & Agenten"
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <DocumentDetailView
        initialArticle={article}
        initialRelated={related}
      />
    </>
  );
}
