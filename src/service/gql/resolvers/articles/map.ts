import type { FINANCEMARKER_EVENT, FINANCEMARKER_MARKET } from "#service/gql/source/financemarker";
import type { Article } from "./types";

export const mapFinancemarkerEventToArticle = (
  event: FINANCEMARKER_EVENT,
  market: FINANCEMARKER_MARKET,
): Article => ({
  id: `financemarker-${market.toLowerCase()}-${event.code}-${event.pub_date}`,
  title: event.title || event.name,
  url: event.link || "",
  excerpt: event.summary || "",
  image: event.source_image || event.logolink || "",
  publishedAt: event.pub_date,
  category: event.collection || "",
  author: event.source || null,
  source: `financemarker:${market.toLowerCase()}`,
});
