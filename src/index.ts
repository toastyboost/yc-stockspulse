import { collect, UnknownTickerError } from "#tasks/collect";
import type { Handler } from "@yandex-cloud/function-types";

export const lambda: Handler.Http = async (
  event
) => {
  try {
    await collect.openInterestBy(event.queryStringParameters?.ticker);
  } catch (error) {
    if (error instanceof UnknownTickerError) {
      return {
        statusCode: 400,
        headers: { "content-type": "application/json; charset=utf-8" },
        body: JSON.stringify({ error: error.message }),
      };
    }
    throw error;
  }

  return {
    statusCode: 200,
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({}),
  };
};

export { graphqlHandler as graphql } from "#service/gql/index";
export { cronPostingHandler as cronPosting } from "#cron/index";
