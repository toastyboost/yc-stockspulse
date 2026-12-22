import openInterest from "./openInterest.gql?raw";
import query from "./query.gql?raw";

export const typeDefs = [openInterest, query].join("\n");
