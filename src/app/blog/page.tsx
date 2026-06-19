import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import { CloudWisp } from "@/components/motifs/Motifs";
import { ArrowRight, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Budget travel guides",
  description:
    "Practical, all-in budget travel guides — how to plan trips that actually fit your number.",
};

function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const [featured, ...rest] = posts;

  return (
    <div className="relative overflow-hidden">
      <CloudWisp className="absolute right-10 top-10 h-16 w-64 text-sun/20" />
      <div className="container-page py-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl text-brand sm:text-5xl">
            Budget travel, done right
          </h1>
          <p className="mt-4 text-lg text-ink/75">
            Real all-in guides — flights, hotels, and daily spend included. No
            airfare-only clickbait.
          </p>
        </div>

        {featured && (
          <Link
            href={`/blog/${featured.slug}`}
            className="group mt-10 block overflow-hidden rounded-2xl border border-line bg-jungle p-8 text-white shadow-card transition-shadow hover:shadow-card-hover sm:p-10"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-sun">
              Featured guide
            </span>
            <h2 className="mt-2 max-w-2xl font-display text-3xl text-white">
              {featured.title}
            </h2>
            <p className="mt-3 max-w-2xl text-jungle-50/85">{featured.description}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 font-medium text-sun">
              Read guide
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex flex-col rounded-2xl border border-line bg-card p-6 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <h3 className="font-display text-xl leading-snug text-brand">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink/70">
                {post.description}
              </p>
              <div className="mt-4 flex items-center gap-3 text-xs text-muted">
                <span>{formatDate(post.date)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {post.readMinutes} min
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
