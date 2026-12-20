/**
 * Deterministic 768-dimensional unit-normalized embedding generator.
 *
 * Uses hashed token & character n-gram projections so pgvector cosine similarity
 * works reliably in zero-key / offline environments, while keeping the exact
 * 768-dim schema expected by Gemini embeddings (`gemini-embedding-001`).
 */
export const EMBEDDING_DIMENSIONS = 768;

function fnv1a(str: string, seed = 2166136261): number {
  let hash = seed >>> 0;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9_+#.-]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

export function computeLocalEmbedding(text: string, dimensions = EMBEDDING_DIMENSIONS): number[] {
  const vec = new Float64Array(dimensions);
  const tokens = tokenize(text);

  if (tokens.length === 0) {
    vec[0] = 1;
    return Array.from(vec);
  }

  for (const token of tokens) {
    const h1 = fnv1a(token, 2166136261);
    const h2 = fnv1a(token, 2654435761);
    const idx1 = h1 % dimensions;
    const idx2 = h2 % dimensions;
    const sign1 = (h1 & 1) === 0 ? 1 : -1;
    const sign2 = (h2 & 1) === 0 ? 1 : -1;
    vec[idx1] += sign1 * 1.0;
    vec[idx2] += sign2 * 0.6;

    // Add light character trigram features for partial / multilingual matches
    if (token.length >= 4) {
      for (let i = 0; i <= token.length - 3; i++) {
        const gram = token.slice(i, i + 3);
        const hg = fnv1a(gram, 16777619);
        vec[hg % dimensions] += ((hg & 1) === 0 ? 1 : -1) * 0.25;
      }
    }
  }

  let norm = 0;
  for (let i = 0; i < dimensions; i++) {
    norm += vec[i] * vec[i];
  }
  const mag = Math.sqrt(norm) || 1;
  return Array.from(vec, (val) => Number((val / mag).toFixed(6)));
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}
