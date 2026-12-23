import { articlesResolvers } from "./articles";
import { calendarResolvers } from "./economic-calendar";
import { openInterestResolvers } from "./open-interest";

export const resolvers = {
  Query: {
    //
    ...openInterestResolvers,
    ...articlesResolvers,
    ...calendarResolvers,
  },
};
