import openInterest from "./openInterest.gql?raw";
import query from "./query.gql?raw";
import articles from "./articles.gql?raw";

export const typeDefs = [query, openInterest, articles].join("\n");
