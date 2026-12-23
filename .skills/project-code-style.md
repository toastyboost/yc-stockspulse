---
name: project-code-style
description: >
  Project conventions for external API types, GraphQL organization, generated YDB
  code, and serverless configuration in yc-stockspulse.
---

# Project code style

## External API types

- Name every type that models an external API in `UPPER_SNAKE_CASE`.
- Prefix names with the source system: `TBANK_MONEY`, `MOEX_OPEN_POSITION`,
  `BCS_ARTICLE`.
- Apply the rule to request parameters, response objects, nested API objects,
  and API unions. Update every import and export when renaming a type.
- Keep application and GraphQL domain types separate from transport types. Map
  external response shapes at the source or resolver mapper boundary.

## GraphQL structure

- Keep SDL definitions in `.gql` files under `service/gql/typeDefs`.
- Keep resolvers under `service/gql/resolvers`, grouped by feature, and combine
  them in the resolver index.
- Keep a feature's mapper and local types near its resolver.
- Keep GraphQL schema assembly in the schema module; check resolver fields
  against the SDL when composing the schema.

## YDB and code generation

- Store SQL query files under `service/ydb/sql`.
- Treat generated query code as generated output; make source changes in SQL or
  codegen tooling, then regenerate.
- For dynamic table paths such as `{ticker}`, generate a leading object argument
  containing every path variable. Interpolate the identifier into SQL after
  generation; do not model table identifiers as value parameters.
- Keep date values typed as `String` in generated YDB APIs when the SQL schema
  declares `String`.

## Serverless configuration

- Do not use YAML anchors in `serverless.yml`.
- Put shared environment variables at provider level only when the Yandex
  Serverless plugin propagates them. If a function needs explicit values, declare
  them on that function so they reach the deployed runtime.
- Avoid repeating settings where the framework reliably supports inheritance;
  retain explicit function settings when plugin behavior requires them.

## Names

- Use declarative function names that describe the result or intended action.
- Use one consistent verb for the same operation across a module.
- Follow `.skills/declarative-function-naming.md` for detailed function naming
  guidance.
