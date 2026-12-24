# MajikSKU CLI Status and Development Commands

## Does MajikSKU include a command-line tool?

No. MajikSKU is a JavaScript/TypeScript library. The package does not currently define a `bin` entry or a standalone `majik-sku` executable.

These commands are not part of the package:

~~~bash
majik-sku
npx majik-sku
~~~

Use the library from your application code instead. Follow the [Installation Guide](./INSTALLATION_GUIDE.md) for copy-ready TypeScript examples.

## Install the library

~~~bash
npm install @thezelijah/majik-sku
~~~

## Commands for repository development

The commands below are run from a local clone of the MajikSKU repository. They are not commands that consumers run to operate a SKU record.

Install the repository dependencies:

~~~bash
npm ci
~~~

Run the available checks:

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Check TypeScript types without emitting build output. |
| `npm test` | Run the Vitest test suite once. |
| `npm run test:watch` | Run Vitest in watch mode while developing. |
| `npm run build` | Compile the package into `dist/`. |
| `npm run check` | Run the repository's TypeScript checks, tests, and build. |

For a single verification pass before opening a pull request:

~~~bash
npm run check
~~~

## Using the package from a Node.js script

MajikSKU is imported as an ES module. For example, create a file named `example.mjs`:

~~~js
import { createSKU } from "@thezelijah/majik-sku";

const sku = createSKU({
  id: "sku-cli-example",
  name: "Example Item",
  category: "General",
  type: "generic"
});

sku.assertValid();
console.log(sku.serialize(2));
~~~

Run the script with Node.js:

~~~bash
node example.mjs
~~~

This runs your own script using the MajikSKU library. It is not a built-in MajikSKU CLI.

## Future CLI support

A dedicated command-line interface would be a separate product surface with its own documented commands and supported workflows. No CLI commands are promised by the current package API.
