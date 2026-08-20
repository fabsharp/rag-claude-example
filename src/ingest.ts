import "dotenv/config";
import { readdir, readFile } from "fs/promises";
import path from "path";
import { chunkText } from "./chunk.js";
import { embed } from "./embed.js";
import { loadStore, addAll, saveStore, clearStore } from "./store.js";

/**
 * Lit tous les .txt du dossier docs/, les découpe en chunks,
 * génère leurs embeddings, et les stocke.
 *
 * Usage : npm run ingest
 */
async function main() {
  await loadStore();
  clearStore(); // ré-ingestion complète à chaque lancement, simple pour l'exemple

  const docsDir = path.resolve("docs");
  const files = (await readdir(docsDir)).filter((f) => f.endsWith(".txt"));

  console.log(`${files.length} document(s) trouvé(s) dans docs/`);

  for (const file of files) {
    const content = await readFile(path.join(docsDir, file), "utf-8");
    const chunks = chunkText(content);

    console.log(`  - ${file}: ${chunks.length} chunk(s)`);

    const embeddings = await embed(
      chunks.map((c) => c.text),
      "document"
    );

    addAll(
      chunks.map((c, i) => ({
        id: `${file}-${c.index}`,
        text: c.text,
        source: file,
        embedding: embeddings[i],
      }))
    );
  }

  await saveStore();
  console.log("Ingestion terminée. Store sauvegardé dans vector-store.json");
}

main().catch((err) => {
  console.error("Erreur d'ingestion:", err);
  process.exit(1);
});
