import type { Words } from '../core/nav';
import library from './screens.generated.json';

export type Capture = {
  src: string;
  preview: string;
  thumb: string;
  width: number;
  height: number;
  label: Words;
  caption: Words;
  report?: string;
  reference?: string;
};
export type Product = {
  id: string;
  name: Words;
  heading?: Words;
  lead?: Words;
  shots: Capture[];
  pair?: number[];
  reading?: boolean;
  pdf?: string;
  workbook?: string;
  collection?: 'analysis' | 'assessment';
};
// JSON modules widen the collection discriminant to string.
for (const entry of Object.values(library)) {
  if ('collection' in entry && !['assessment', 'analysis'].includes(entry.collection)) {
    throw new Error('Unknown document collection for ' + entry.id);
  }
}
export const products = library as Record<string, Product>;
export const documents = Object.values(products).filter((group) => group.reading);
export const assessmentDocs = documents.filter((doc) => doc.collection !== 'analysis');
export function cover(id: string) {
  return products[id]?.shots[0]?.thumb;
}
export const pad = (n: number) => String(n).padStart(2, '0');
