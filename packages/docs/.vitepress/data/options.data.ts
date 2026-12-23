import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import * as enhancers from '@hydrateless/enhancers';

/** One enhancer option, read from the TypeScript source and its TSDoc. */
export interface OptionRow {
  name: string;
  type: string;
  description: string;
  /** Default value as source text, when the enhancer declares one. */
  default?: string;
  /** The matching `data-hl-*` attribute, absent for callbacks. */
  attribute?: string;
}

/** One member of the imperative API an enhancer returns. */
export interface ApiRow {
  name: string;
  type: string;
  description: string;
}

export interface EnhancerOptions {
  /** Function name, e.g. `enhanceTabs`. */
  fn: string;
  /** Subpath and docs key, e.g. `tabs`. */
  name: string;
  selector: string;
  options: OptionRow[];
  api: ApiRow[];
}

/** Every enhancer's options, keyed by function name. */
export type OptionsData = Record<string, EnhancerOptions>;

declare const data: OptionsData;
export { data };

const src = fileURLToPath(new URL('../../../enhancers/src/', import.meta.url));

const kebab = (name: string): string => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** TSDoc text as the small inline Markdown the docs tables render. */
function describe(symbol: ts.Symbol, checker: ts.TypeChecker): string {
  return ts
    .displayPartsToString(symbol.getDocumentationComment(checker))
    .replace(/\{@link\s+([^}|]+)(?:\|[^}]*)?\}/g, '`$1`')
    .replace(/\s+/g, ' ')
    .trim();
}

export default {
  watch: ['../../../enhancers/src/*/index.ts', '../../../enhancers/src/core/dialog.ts'],
  load(): OptionsData {
    const dirs = readdirSync(src).filter(
      (dir) => dir !== 'core' && statSync(src + dir).isDirectory(),
    );
    const program = ts.createProgram(
      dirs.map((dir) => `${src}${dir}/index.ts`),
      {
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
        strict: true,
        noEmit: true,
        types: [],
      },
    );
    const checker = program.getTypeChecker();
    const print = (type: ts.Type): string =>
      checker
        .typeToString(
          type,
          undefined,
          ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType,
        )
        .replace(/"/g, "'");

    const members = (type: ts.Type, at: ts.Node) =>
      type.getProperties().map((property) => {
        const declared = property.valueDeclaration;
        // Prefer the authored type text: it keeps aliases such as `Placement`
        // readable instead of expanding them to every literal.
        const node =
          declared && (ts.isPropertySignature(declared) || ts.isPropertyDeclaration(declared))
            ? declared.type
            : undefined;
        const text = node
          ? node.getText().replace(/\s+/g, ' ').replace(/^\| /, '')
          : print(checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(property, at)));
        return { name: property.name, type: text, description: describe(property, checker) };
      });

    const result: OptionsData = {};
    for (const dir of dirs) {
      const file = program.getSourceFile(`${src}${dir}/index.ts`);
      const module = file && checker.getSymbolAtLocation(file);
      if (!file || !module) continue;
      const exported = checker.getExportsOfModule(module);
      const fn = exported.find((symbol) => /^enhance[A-Z]/.test(symbol.name));
      if (!fn) continue;
      const enhancer = (enhancers as unknown as Record<string, typeof enhancers.enhanceTabs>)[
        fn.name
      ];
      // `defineEnhancer<Options, Api>(...)`: the call's type arguments are the
      // exact contract, including the shared dialog types.
      let args: readonly ts.TypeNode[] = [];
      const visit = (node: ts.Node): void => {
        if (
          ts.isCallExpression(node) &&
          node.expression.getText() === 'defineEnhancer' &&
          node.typeArguments
        ) {
          args = node.typeArguments;
        }
        if (args.length === 0) ts.forEachChild(node, visit);
      };
      visit(file);
      if (args.length < 2) throw new Error(`No defineEnhancer<Options, Api> call in ${dir}`);

      const definition = enhancer.definition;
      const defaults = (definition.defaults ?? {}) as Record<string, unknown>;
      const attributes = (definition.attributes ?? {}) as Record<string, unknown>;
      result[fn.name] = {
        fn: fn.name,
        name: dir,
        selector: definition.selector,
        options: members(checker.getTypeFromTypeNode(args[0]), args[0]).map((row) => ({
          ...row,
          ...(defaults[row.name] === undefined
            ? {}
            : {
                default:
                  typeof defaults[row.name] === 'string'
                    ? `'${defaults[row.name]}'`
                    : JSON.stringify(defaults[row.name]),
              }),
          ...(row.name in attributes ? { attribute: `data-hl-${kebab(row.name)}` } : {}),
        })),
        api: members(checker.getTypeFromTypeNode(args[1]), args[1]),
      };
    }
    return result;
  },
};
