export type ArticlesArgs = {
  source: ("bcs" | "financemarker_rus" | "financemarker_foreign")[];
};

export type Article = {
  id: string;
  title: string;
  url: string;
  excerpt: string;
  image: string;
  publishedAt: string;
  category: string;
  author: string | null;
  source: string;
};
