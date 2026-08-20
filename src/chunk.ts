/**
 * Découpe un texte en chunks avec chevauchement, en respectant les
 * frontières de paragraphes autant que possible. Une approche simple
 * suffit largement pour démarrer — pas besoin d'un splitter sophistiqué
 * tant que vos documents ne sont pas énormes.
 */
export interface Chunk {
  text: string;
  index: number;
}

export function chunkText(
  text: string,
  chunkSize = 800, // en caractères, approximation grossière des tokens
  overlap = 150
): Chunk[] {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let current = "";

  const pushCurrent = () => {
    if (current.trim().length > 0) {
      chunks.push({ text: current.trim(), index: chunks.length });
    }
  };

  for (const para of paragraphs) {
    if ((current + "\n\n" + para).length > chunkSize && current.length > 0) {
      pushCurrent();
      // on garde les derniers `overlap` caractères pour le contexte
      current = current.slice(-overlap) + "\n\n" + para;
    } else {
      current = current ? current + "\n\n" + para : para;
    }
  }
  pushCurrent();

  return chunks;
}
