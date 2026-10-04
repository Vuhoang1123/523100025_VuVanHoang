/**
 * Utility to format raw LaTeX & Scientific expressions (Math, Physics, Chemistry)
 * while preserving TeX mathematical delimiters for KaTeX rendering.
 */
export const formatMathText = (text: string): string => {
  if (!text) return '';
  let result = text;

  // 1. Normalize LaTeX block delimiters: \[ ... \] -> $$ ... $$
  result = result.replace(/\\\[([\s\S]*?)\\\]/g, '\n\n$$$$ $1 $$$$\n\n');

  // 2. Normalize LaTeX inline delimiters: \( ... \) -> $ ... $
  result = result.replace(/\\\(([\s\S]*?)\\\)/g, '$$ $1 $$');

  // 3. Ensure unwrapped fractions like \frac{A}{B} outside $ are wrapped in $
  result = result.replace(/(?<!\$)\\frac\{([^{}]+)\}\{([^{}]+)\}(?!\$)/g, '$$\\frac{$1}{$2}$$');

  // 4. Ensure unwrapped radicals like \sqrt{A} outside $ are wrapped in $
  result = result.replace(/(?<!\$)\\sqrt\{([^{}]+)\}(?!\$)/g, '$$\\sqrt{$1}$$');

  // 5. Ensure unwrapped sets like \mathbb{R} outside $ are wrapped in $
  result = result.replace(/(?<!\$)\\mathbb\{([^{}]+)\}(?!\$)/g, '$$\\mathbb{$1}$$');

  return result;
};
