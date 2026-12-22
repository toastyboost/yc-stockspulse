import { buildSchema, isObjectType } from "graphql";
import { resolvers } from "./resolvers";
import { typeDefs } from "./typeDefs";

export const schema = buildSchema(typeDefs);

for (const [typeName, fields] of Object.entries(resolvers)) {
  const type = schema.getType(typeName);
  if (!isObjectType(type)) throw new Error(`Unknown GraphQL type: ${typeName}`);

  for (const [fieldName, resolver] of Object.entries(fields)) {
    const field = type.getFields()[fieldName];
    if (!field) throw new Error(`Unknown GraphQL field: ${typeName}.${fieldName}`);
    field.resolve = resolver;
  }
}
