import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const tempDir = path.join(root, '.tmp-tool-audit');
const filesToCompile = [
  'src/data/tools.ts',
  'src/data/bankingPaymentData.ts',
  'src/seo/seoUtils.ts',
  'src/seo/toolSeoRegistry.ts',
];

const relativeImportPattern = /from\s+['"](\.[^'"]+)['"]/g;

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function compileFile(relativePath, seen = new Set()) {
  if (seen.has(relativePath)) return;
  seen.add(relativePath);
  const sourcePath = path.join(root, relativePath);
  const source = await fs.readFile(sourcePath, 'utf8');

  const dir = path.dirname(sourcePath);
  for (const match of source.matchAll(relativeImportPattern)) {
    const spec = match[1];
    const resolved = path.relative(root, path.resolve(dir, `${spec}.ts`)).replace(/\\/g, '/');
    try {
      await fs.access(path.join(root, resolved));
      await compileFile(resolved, seen);
    } catch {
      const tsxResolved = path.relative(root, path.resolve(dir, `${spec}.tsx`)).replace(/\\/g, '/');
      try {
        await fs.access(path.join(root, tsxResolved));
        await compileFile(tsxResolved, seen);
      } catch {
        // Non-local or unsupported import for this audit script.
      }
    }
  }

  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ES2020,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
    fileName: sourcePath,
  }).outputText.replace(relativeImportPattern, (_match, spec) => {
    if (spec.endsWith('.js')) return `from '${spec}'`;
    return `from '${spec}.js'`;
  });

  const outPath = path.join(tempDir, relativePath.replace(/\.(ts|tsx)$/, '.js'));
  await ensureDir(path.dirname(outPath));
  await fs.writeFile(outPath, transpiled, 'utf8');
}

for (const file of filesToCompile) {
  await compileFile(file);
}

const { tools } = await import(pathToFileURL(path.join(tempDir, 'src/data/tools.js')).href);
const { toolSeoProfiles } = await import(pathToFileURL(path.join(tempDir, 'src/seo/toolSeoRegistry.js')).href);
const toolRouterSource = await fs.readFile(path.join(root, 'src/tools/ToolRouter.tsx'), 'utf8');

const rows = tools.map(tool => {
  const profile = toolSeoProfiles[tool.id];
  const implemented = new RegExp(`\\b${tool.component}\\b`).test(toolRouterSource);
  const missing = [];
  const fixed = [];

  if (!implemented) missing.push('Tool component not mapped in ToolRouter');
  else fixed.push('Tool route mapped');

  if ((profile?.keywordCount || 0) < 100) missing.push('Keyword coverage below 100 phrases');
  else fixed.push('100+ keyword profile');

  if (!profile?.faqs?.length) missing.push('FAQ missing');
  else fixed.push(`${profile.faqs.length} FAQs generated`);

  if (!profile?.schema) missing.push('Schema missing');
  else fixed.push('Schema generated');

  if (!profile?.relatedTools?.length) missing.push('Related tools missing');
  else fixed.push('Related tools linked');

  if (tool.requiresApi) missing.push('Requires trusted API or verified dataset for live results');
  else fixed.push('Works with local logic');

  return {
    toolName: tool.name,
    slug: tool.slug || tool.id,
    category: tool.category,
    functionalityStatus: implemented ? (tool.requiresApi ? 'Frontend ready; live data requires API' : 'Implemented') : 'Missing route mapping',
    seoStatus: (profile?.keywordCount || 0) >= 100 && (profile?.faqs?.length || 0) >= 5 && !!profile?.schema ? 'Ready' : 'Needs review',
    keywordCount: profile?.keywordCount || 0,
    faqCount: profile?.faqs?.length || 0,
    schemaStatus: profile?.schema ? 'Ready' : 'Missing',
    relatedToolsStatus: profile?.relatedTools?.length ? 'Ready' : 'Missing',
    responsiveStatus: 'Shared responsive tool shell in use',
    missingItems: missing,
    fixedItems: fixed,
  };
});

const markdown = [
  '# Tool Validation Report',
  '',
  `Generated: ${new Date().toISOString()}`,
  '',
  '| Tool | Slug | Category | Functionality | SEO | Keywords | FAQs | Schema | Related | Responsive | Missing / Fixed |',
  '|---|---|---|---|---|---:|---:|---|---|---|---|',
  ...rows.map(row => `| ${row.toolName} | ${row.slug} | ${row.category} | ${row.functionalityStatus} | ${row.seoStatus} | ${row.keywordCount} | ${row.faqCount} | ${row.schemaStatus} | ${row.relatedToolsStatus} | ${row.responsiveStatus} | Missing: ${row.missingItems.join('; ') || 'None'} / Fixed: ${row.fixedItems.join('; ') || 'None'} |`),
  '',
].join('\n');

await fs.writeFile(path.join(root, 'TOOL_VALIDATION_REPORT.json'), JSON.stringify(rows, null, 2));
await fs.writeFile(path.join(root, 'TOOL_VALIDATION_REPORT.md'), markdown);

console.log(`Generated tool validation report for ${rows.length} tools.`);
