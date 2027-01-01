export function features(files, { extras, viewTransitions }) {
  const layout = 'src/layouts/BaseLayout.astro';
  if (viewTransitions) {
    files[layout] = files[layout]
      .replace('---\n', "---\nimport { ClientRouter, fade } from 'astro:transitions';\n")
      .replace('<html ', "<html transition:animate={fade({ duration: '160ms' })} ")
      .replace('  </head>', '    <ClientRouter fallback="swap" />\n  </head>');
  }
  const robots = 'src/pages/robots.txt.ts';
  const sitemap = extras.includes('sitemap');
  if (!extras.includes('robots')) delete files[robots];
  else if (!sitemap) {
    files[robots] = `import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = () => new Response('User-agent: *\\nAllow: /\\n', {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});
`;
  }
  if (!sitemap) files[layout] = files[layout].replace(/^.*sitemapURL.*\n/gm, '');
  const tags = [];
  if (extras.includes('open-graph')) tags.push(
    '<meta property="og:type" content="website" />',
    '<meta property="og:title" content={title} />',
    '<meta property="og:description" content={description} />',
    '<meta property="og:url" content={canonicalURL.href} />',
  );
  if (extras.includes('dark')) {
    files[layout] = files[layout].replace('scheme-light', 'scheme-light dark:scheme-dark');
    files['src/styles/global.css'] += `
@media (prefers-color-scheme: dark) {
  :root {
    --color-background: #0f172a;
    --color-surface: #1e293b;
    --color-border: #475569;
    --color-foreground: #f8fafc;
    --color-muted: #cbd5e1;
    --color-primary: #93c5fd;
    --color-primary-hover: #bfdbfe;
    --color-on-primary: #0f172a;
  }
}
`;
  }
  if (extras.includes('content')) {
    const ext = extras.includes('mdx') ? 'mdx' : 'md';
    files['src/content.config.ts'] = `import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: '**/*.${ext === 'md' ? 'md' : '{md,mdx}'}', base: './src/content/posts' }),
    schema: z.object({ title: z.string(), description: z.string(), date: z.coerce.date() }),
  }),
};
`;
    files['src/content/posts/welcome.' + ext] = `---
title: Bienvenida
description: Primera publicación del sitio.
date: ${new Date().toISOString().slice(0, 10)}
---

Esta es la primera publicación del sitio.
`;
    files['src/pages/posts/[id].astro'] = `---
import { getCollection, render, type CollectionEntry } from 'astro:content';
import BaseLayout from '@/layouts/BaseLayout.astro';

export const prerender = true;
export async function getStaticPaths() {
  return (await getCollection('posts')).map(post => ({ params: { id: post.id }, props: { post } }));
}

interface Props { post: CollectionEntry<'posts'> }
const { post } = Astro.props;
const { Content } = await render(post);
---

<BaseLayout title={post.data.title} description={post.data.description}>
  <article class="page-shell section-space">
    <h1 class="text-3xl font-bold">{post.data.title}</h1>
    <Content />
  </article>
</BaseLayout>
`;
  }
  if (extras.includes('rss')) {
    tags.push('{!noindex && <link rel="alternate" type="application/rss+xml" title={SITE_DATA.name} href={publicPath("/rss.xml")} />}');
    const posts = extras.includes('content');
    files['src/pages/rss.xml.ts'] = `import type { APIRoute } from 'astro';
import rss from '@astrojs/rss';
import { publicPath } from '@/lib/routes.ts';
${posts ? "import { getCollection } from 'astro:content';" : "import { SITE_PAGES } from '@/lib/navigation.ts';"}
import { SITE_DATA } from '@/lib/site.ts';
import { TEXTS_GENERAL } from '@/lib/texts.ts';

export const prerender = true;

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error(TEXTS_GENERAL.errors.siteRequired);
  return rss({
    title: SITE_DATA.name,
    description: SITE_DATA.description,
    site,
    items: ${posts ? `(await getCollection('posts'))
      .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
      .map(({ id, data }) => ({
        title: data.title,
        description: data.description,
        pubDate: data.date,
        link: publicPath('/posts/' + id + '/'),
      }))` : `[{
      title: SITE_PAGES.Home.title,
      description: SITE_PAGES.Home.description,
      link: publicPath(SITE_PAGES.Home.href),
    }]`},
  });
};
`;
  }
  if (tags.length) files[layout] = files[layout].replace('  </head>', '    ' + tags.join('\n    ') + '\n  </head>');
}
