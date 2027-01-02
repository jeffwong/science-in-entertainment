import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Group = { kind: 'shows' | 'topics'; name: string; slug: string; posts: Post[] };

// Drafts show while writing (npm run dev), with SHOW_DRAFTS=true, and in Cloudflare's builds of
// any branch except main. The live site is built from main, so it never has them.
const branch = process.env.WORKERS_CI_BRANCH;
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === 'true' || (!!branch && branch !== 'main');

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => showDrafts || !data.draft);
  return posts.sort((a, b) => +b.data.date - +a.data.date || a.id.localeCompare(b.id));
}

export const slug = (s: string) =>
  s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

export function groups(posts: Post[], kind: Group['kind']): Group[] {
  const found = new Map<string, Group>();
  for (const post of posts)
    for (const name of kind === 'shows' ? [post.data.show] : post.data.topics) {
      const key = slug(name);
      if (!found.has(key)) found.set(key, { kind, name, slug: key, posts: [] });
      found.get(key)!.posts.push(post);
    }
  return [...found.values()].sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name));
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

// Counts only the words a reader sees: no image descriptions, link addresses, tags or diagram code.
// 238 words a minute is a typical adult's silent reading speed.
export function readingTime(post: Post) {
  const words = (post.rendered?.html ?? post.body ?? '')
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return `${Math.max(1, Math.round(words / 238))} min read`;
}
