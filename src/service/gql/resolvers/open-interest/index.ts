import { GraphQLError } from "graphql";
import type { GraphqlContext } from "../../types";
import type { ArticlesArgs, OpenInterestArgs, OpenInterestHistoryArgs } from "./types";
import { mapOpenInterest } from "./mappers";
import { dateParam, tickerParam } from "./utils";
import { bcs } from "#service/gql/source/bcs";
import { mapBcsArticleToShortArticle } from "#service/gql/source/bcs/map";

/** Резолверы GraphQL для истории открытых позиций по тикеру. */
export const openInterestResolvers = {
  /** Возвращает уникальные тикеры, для которых в YDB есть история. */
  async openInterestTickers(_: unknown, _args: unknown, context: GraphqlContext): Promise<string[]> {
    const rows = await (await context.getQueries()).getOpenInterestTickers();
    return rows.map(({ ticker }) => ticker);
  },

  /** Возвращает позиции за указанную дату или null, если записи нет. */
  async openInterest(_: unknown, { ticker, date }: OpenInterestArgs, context: GraphqlContext) {
    const args = { ticker: tickerParam(ticker), date: dateParam(date) };
    const row = await (await context.getQueries()).getOpenInterestByDate(args);
    return row ? mapOpenInterest(row) : null;
  },

  /** Возвращает до 1000 записей за включительный диапазон дат, начиная с новых. */
  async openInterestHistory(_: unknown, { ticker, from, to }: OpenInterestHistoryArgs, context: GraphqlContext) {
    const args = { ticker: tickerParam(ticker), from: dateParam(from), to: dateParam(to) };
    if (args.from > args.to) throw new GraphQLError("from должна быть не позже to");
    const rows = await (await context.getQueries()).getOpenInterestHistory(args);
    return rows.map(mapOpenInterest);
  },

  /** Возвращает новости из выбранного источника */
  async articles(_: unknown, { source }: ArticlesArgs) {
    if (!source) throw new GraphQLError("Не выбран источник новостей");

    const news = await bcs.getArticles()
    return news.data.map(mapBcsArticleToShortArticle)
  },
};
