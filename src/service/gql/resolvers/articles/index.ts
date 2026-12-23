import { GraphQLError } from "graphql";

import type { ArticlesArgs, } from "./types";

import { bcs } from "#service/gql/source/bcs";
import { financemarker } from "#service/gql/source/financemarker";
import { mapBcsArticleToShortArticle } from "#service/gql/source/bcs/map";
import { mapFinancemarkerEventToArticle } from "./map";

/** Резолверы GraphQL для истории открытых позиций по тикеру. */
export const articlesResolvers = {

  /** Возвращает новости из выбранного источника */
  async articles(_: unknown, { source }: ArticlesArgs) {
    if (!source) throw new GraphQLError("Не выбран источник новостей");

    const articles = [];
    if (source.includes("bcs")) {
      const response = await bcs.getArticles();
      articles.push(...response.data.map(mapBcsArticleToShortArticle));
    }

    const markets = [
      ...(source.includes("financemarker_rus") ? (["RUS"] as const) : []),
      ...(source.includes("financemarker_foreign") ? (["FOREIGN"] as const) : []),
    ];
    const marketArticles = await Promise.all(markets.map(async market => {
      const response = await financemarker.events(market);
      return response.events.map(event => mapFinancemarkerEventToArticle(event, market));
    }));
    articles.push(...marketArticles.flat());

    return articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  },
};
