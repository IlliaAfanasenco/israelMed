import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

/** Forbids importing from the given folders, so the two products stay independent. */
function forbidImportsFrom(folders, message) {
  return {
    'no-restricted-imports': [
      'error',
      { patterns: [{ group: folders.map((folder) => `@/${folder}/*`), message }] },
    ],
  };
}

const eslintConfig = [
  { ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**'] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    files: ['src/products/clinic-search/**'],
    rules: forbidImportsFrom(
      ['products/whatsapp-desk'],
      'Products must stay independent. Move shared code to src/core.',
    ),
  },
  {
    files: ['src/products/whatsapp-desk/**'],
    rules: forbidImportsFrom(
      ['products/clinic-search'],
      'Products must stay independent. Move shared code to src/core.',
    ),
  },
  {
    files: ['src/core/**', 'src/ui/**'],
    rules: forbidImportsFrom(['products', 'app'], 'Shared code must not depend on a product.'),
  },
];

export default eslintConfig;
