import { openInterestResolvers } from "./open-interest";

export const resolvers = {
  Query: { ...openInterestResolvers },
};
