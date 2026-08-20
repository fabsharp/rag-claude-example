import { readFile, writeFile } from "fs/promises";
import { existsSync } from "fs";

/**
 * Store vectoriel minimal, persisté dans un fichier JSON.
 *
 * C'est volontairement le plus simple possible pour que l'exemple tourne
 * sans base de données externe. Pour de la production avec des milliers
 * de documents, remplacez ce fichier par pgvector, Qdrant, Chroma, etc.
 * — l'interface (search / addAll / save / load) reste la même.
 */

export interface VectorRecord {
  id: string;
  text: string;
  source: string;
  embedding: number[];
}

const STORE_PATH = "./vector-store.json";

let records: VectorRecord[] = [];

export async function loadStore(): Promise<void> {
  if (existsSync(STORE_PATH)) {
    records = JSON.parse(await readFile(STORE_PATH, "utf-8"));
  }
}

export async function saveStore(): Promise<void> {
  await writeFile(STORE_PATH, JSON.stringify(records, null, 2));
}

export function addAll(newRecords: VectorRecord[]): void {
  records.push(...newRecords);
}

export function clearStore(): void {
  records = [];
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function search(
  queryEmbedding: number[],
  topK = 4
): (VectorRecord & { score: number })[] {
  return records
    .map((r) => ({ ...r, score: cosineSimilarity(queryEmbedding, r.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function storeSize(): number {
  return records.length;
}
