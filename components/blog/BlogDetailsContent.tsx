"use client";

import React from "react";
import Image from "next/image";
import { BlogDetail, getAuthorInitial, getAuthorBgColor } from "@/lib/blogsData";

interface Props {
  blog: BlogDetail;
}

const decodeHtml = (str?: string): string => {
  if (!str) return "";
  return str
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'");
};

export default function BlogDetailsContent({ blog }: Props) {
  return (
    <article className="w-full bg-[#f4f6f9] text-[#001837] py-16 md:py-24 px-4 sm:px-6 lg:px-12 border-b border-slate-200/80">
      <div className="container mx-auto max-w-7xl">
        {/* 1. Main Uppercase Title (Centered) */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[46px] font-black uppercase text-[#001837] text-center mb-6 leading-tight tracking-tight max-w-4xl mx-auto">
          {blog?.title}
        </h1>

        {/* 2. Author & Date Meta Bar */}
        <div className="flex items-center justify-between max-w-4xl mx-auto mb-8 px-2 border-b border-slate-200/60 pb-6">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden border border-slate-300 shadow-xs flex-shrink-0 flex items-center justify-center">
              {blog?.author?.avatar && blog.author.avatar.trim() !== "" ? (
                <Image
                  src={blog.author.avatar}
                  alt={blog?.author?.name || "Author"}
                  fill
                  unoptimized
                  className="object-cover object-center"
                  sizes="36px"
                />
              ) : (
                <div
                  className={`w-full h-full flex items-center justify-center font-bold text-xs ${getAuthorBgColor(
                    blog?.author?.name
                  )}`}
                >
                  {getAuthorInitial(blog?.author?.name)}
                </div>
              )}
            </div>
            <span className="text-slate-800 font-extrabold text-sm sm:text-base">
              {blog?.author?.name}
            </span>
          </div>

          <span className="text-[#007eff] font-black text-xs sm:text-sm uppercase tracking-wider">
            {blog?.date}
          </span>
        </div>

        {/* 3. Hero Article Featured Image */}
        <div className="relative w-full max-w-5xl mx-auto h-[360px] sm:h-[460px] md:h-[500px] overflow-hidden mb-12">
          {blog?.image && (
            <Image
              src={blog.image}
              alt={blog?.title || "Blog Image"}
              fill
              unoptimized
              priority
              className="object-contain object-center"
              sizes="(max-width: 1024px) 100vw, 80vw"
            />
          )}
        </div>

        {/* 4. Article Reading Body */}
        <div className="max-w-5xl mx-auto space-y-10 text-slate-700 text-base sm:text-lg leading-relaxed font-normal">
          {/* Intro Paragraph */}
          {blog?.introParagraph && (
            <div
              className="text-slate-700 font-medium text-base sm:text-lg leading-relaxed [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-extrabold [&_h2]:text-[#001837] [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-extrabold [&_h3]:text-[#001837] [&_h3]:mt-5 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ul]:my-3 [&_a]:text-[#007eff] [&_a]:underline font-bold"
              dangerouslySetInnerHTML={{ __html: decodeHtml(blog.introParagraph) }}
            />
          )}

          {/* Dynamic Article Sections */}
          {blog?.sections?.map((section, idx) => (
            <div key={idx} className="space-y-4 pt-2">
              {section?.title && (
                <h2 className="text-2xl sm:text-3xl font-extrabold uppercase text-[#001837] tracking-tight">
                  {section.title}
                </h2>
              )}
              {section?.paragraphs?.map((p, pIdx) => (
                <div
                  key={pIdx}
                  className="text-slate-600 font-normal leading-relaxed [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-extrabold [&_h2]:text-[#001837] [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-extrabold [&_h3]:text-[#001837] [&_h3]:mt-5 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ul]:my-3 [&_a]:text-[#007eff] [&_a]:underline font-bold [&_p]:mb-4"
                  dangerouslySetInnerHTML={{ __html: decodeHtml(p) }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
