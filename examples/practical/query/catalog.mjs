import { readFile } from "node:fs/promises";
import { buildSchema, graphql } from "graphql";
const schema = buildSchema("type Product { id: ID!, name: String!, price: Int! } type Query { product(id: ID!): Product }");
const source = await readFile("product.graphql", "utf8");
for (const row of [{ id: "1", name: "Pen", price: 3 }, { id: "2", name: "Bag", price: 12 }]) {
  const result = await graphql({
    schema, source, variableValues: { id: row.id },
    rootValue: { product: ({ id }) => id === row.id ? row : null },
  });
  if (result.errors) throw result.errors[0];
  console.log(JSON.stringify(result.data));
}
