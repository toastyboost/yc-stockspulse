import fs from "node:fs";

const file = new URL("../src/service/ydb/typescript/queries.ts", import.meta.url);
let source = fs.readFileSync(file, "utf8");
const marker = /(^\s*\/\/ -- name: [^\n]+\n)([\s\S]*?)(?=^\s*\/\/ -- name: |^\s*}\s*$)/gm;
let changedMethods = 0;

source = source.replace(marker, (block, annotation, methodSource) => {
  const placeholders = [...methodSource.matchAll(/`[^`]*\{([A-Za-z_$][\w$]*)\}[^`]*`/g)];
  const names = [...new Set(placeholders.map((match) => match[1]))];
  if (!names.length) return block;

  const methodSignature = /async\s+\w+\(([^)]*)\)(\s*:\s*Promise<[^>]+>\s*\{)/;
  const signature = methodSource.match(methodSignature);
  if (!signature) throw new Error("Could not find generated method signature for dynamic table query");

  const existingParameters = signature[1].trim();
  const tableArgs = `{${names.join(", ")}}: { ${names.map((name) => `${name}: string`).join("; ")} }`;
  const updatedParameters = existingParameters ? `${tableArgs}, ${existingParameters}` : tableArgs;
  methodSource = methodSource.replace(methodSignature, (_match, _params, returnType) => {
    const methodName = signature[0].match(/async\s+(\w+)/)[1];
    return `async ${methodName}(${updatedParameters})${returnType}`;
  });

  for (const name of names) {
    const placeholder = new RegExp(`\\{${name}\\}`, "g");
    // Turn the generated SQL string literal into concatenation so the table path is dynamic.
    methodSource = methodSource.replace(/"([^"\n]*\{[A-Za-z_$][\w$]*\}[^"\n]*)"/g, (literal) => {
      const content = literal.slice(1, -1);
      if (!content.includes(`{${name}}`)) return literal;
      const pieces = content.split(placeholder);
      return pieces.map((piece, index) => `${index ? ` + ${name} + ` : ""}"${piece}"`).join("");
    });
  }

  changedMethods++;
  return annotation + methodSource;
});

if (changedMethods) fs.writeFileSync(file, source);

// sqlc-ydb maps YDB's binary String to Uint8Array. Project dates are textual,
// so expose them as strings while encoding/decoding at the SDK boundary.
let changedStringTypes = false;
source = source.replace(/(:\s*)Uint8Array\b/g, (_match, prefix) => {
  changedStringTypes = true;
  return `${prefix}string`;
});

source = source.replace(/new Bytes\(args\.date\)/g, () => {
  changedStringTypes = true;
  return 'new Bytes(Buffer.from(args.date, "utf8"))';
});
source = source.replace(/new Bytes\(date\)/g, () => {
  changedStringTypes = true;
  return 'new Bytes(Buffer.from(date, "utf8"))';
});

// Query results still contain bytes at runtime even though the public generated
// row type now describes the decoded textual date.
source = source.replace(
  /return rows\[0\] \?\? null;/g,
  (statement) => {
    if (!source.includes("GetOpenInterestByDateRow")) return statement;
    changedStringTypes = true;
    return [
      "const row = rows[0];",
      "if (!row) return null;",
      'return { ...row, date: Buffer.from(row.date as unknown as Uint8Array).toString("utf8") };',
    ].join("\n");
  },
);

if (changedStringTypes) fs.writeFileSync(file, source);
console.log(
  [
    changedMethods ? `Added dynamic table arguments to ${changedMethods} generated method(s).` : "No dynamic table identifiers found.",
    changedStringTypes ? "Mapped generated YDB String dates to TypeScript string." : "No generated Uint8Array date types found.",
  ].join(" "),
);
