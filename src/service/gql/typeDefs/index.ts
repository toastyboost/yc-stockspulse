import query from "./query.gql?raw";

import openInterest from "../resolvers/open-interest/types.gql?raw";
import articles from "../resolvers/articles/types.gql?raw";
import economicCalendar from "../resolvers/economic-calendar/types.gql?raw";

export const typeDefs = [query, openInterest, articles, economicCalendar].join("\n");
