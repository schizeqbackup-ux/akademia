export function stripDiacritics(input: string): string {
  return input
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeForGame(input: string, ignoreDiacritics: boolean): string {
  const clean = input.trim().toUpperCase();
  return ignoreDiacritics ? stripDiacritics(clean) : clean;
}

export interface LetterTile {
  id: string;
  char: string;
}

export function buildScrambledTiles(
  word: string,
  ignoreDiacritics: boolean,
  distractorCount = 2
): LetterTile[] {
  const target = normalizeForGame(word, ignoreDiacritics).split('');
  const alphabet = 'ABCDEFGHIJKLMNOPRSTUWYZ';
  const extras: string[] = [];

  while (extras.length < distractorCount) {
    const randomChar = alphabet[Math.floor(Math.random() * alphabet.length)];
    if (!target.includes(randomChar) && !extras.includes(randomChar)) {
      extras.push(randomChar);
    }
  }

  const combined = [...target, ...extras];
  // Fisher-Yates shuffle
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }

  return combined.map((char, idx) => ({
    id: `${char}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    char,
  }));
}
