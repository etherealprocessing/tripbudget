import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPost } from "@/lib/blog";
import { Markdown } from "@/components/blog/Markdown";
import { SearchForm } from "@/components/search/SearchForm";
import { AdSlot } from "@/components/ads/AdSlot";
import { ArrowLeft, Clock } from "lucide-react";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: "Guide not found" };
  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    openGraph: { title: post.title, description: post.description, type: "article" },
  };
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <article className="container-page py-12">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand"
      >
        <ArrowLeft className="h-4 w-4" /> All guides
      </Link>

      <div className="mx-auto mt-6 max-w-2xl">
        <header>
          <h1 className="text-balance font-display text-4xl leading-tight text-brand">
            {post.title}
          </h1>
          <div className="mt-3 flex items-center gap-3 text-sm text-muted">
            <span>
              {new Date(post.date + "T00:00:00").toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {post.readMinutes} min read
            </span>
          </div>
        </header>

        <div className="mt-8">
          <Markdown>{post.content}</Markdown>
        </div>

        {/* Embedded mini search widget */}
        <div className="mt-12 rounded-2xl border border-line bg-card/70 p-6 shadow-card">
          <h2 className="font-display text-2xl text-brand">Try it on your budget</h2>
          <p className="mt-1 text-sm text-muted">
            Set your number and see trips that actually fit — flights, hotel, and
            daily spend all in.
          </p>
          <div className="mt-4">
            <SearchForm variant="compact" />
          </div>
        </div>

        <div className="my-10">
          <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BLOG} label="Sponsored" />
        </div>
      </div>

      {/* Related */}
      <div className="mx-auto mt-4 max-w-2xl">
        <h2 className="font-display text-xl text-brand">Keep reading</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {related.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="rounded-xl border border-line bg-card p-4 text-sm font-medium text-brand shadow-card transition-shadow hover:shadow-card-hover"
            >
              {p.title}
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
