import { run } from "./run";
import { YdbType } from "./types";

export type YdbColumn = {
  type: YdbType;
  notNull?: boolean;
  primaryKey?: boolean;
};

export type YdbTableSchema = Record<string, YdbColumn>;

export const drop = {
  tables: async (directory: string, tables: string[]) => {
    const sql = await run();

    for (const table of tables) {
      const tablePath = `${directory}/${table}`;
      await sql(`DROP TABLE \`${tablePath}\``);
      console.log(`Таблица ${tablePath} удалена`);
    }
  },
};

export const createTable = async <T extends YdbTableSchema>(
  directory: string,
  table: string,
  schema: T,
) => {
  const sql = await run();
  const tablePath = `${directory}/${table}`;

  const columns = Object.entries(schema);

  const primaryKeys = columns
    .filter(([, definition]) => definition.primaryKey)
    .map(([name]) => name);

  const definitions = columns.map(([name, definition]) => {
    const columnIdentifier = (name);
    return `${columnIdentifier} ${definition.type}${definition.notNull ? " NOT NULL" : ""}`;
  });

  definitions.push(`PRIMARY KEY (${primaryKeys.join(", ")})`);

  await sql(`CREATE TABLE IF NOT EXISTS \`${tablePath}\` (\n  ${definitions.join(",\n  ")}\n)`);
  console.log(`Таблица ${tablePath} создана`);

};
