export interface SlugifyOptions {
  maxLen?: number;
}

const ACCENTS: Record<string, string> = {
  à: 'a', á: 'a', â: 'a', ã: 'a', ä: 'a', å: 'a',
  è: 'e', é: 'e', ê: 'e', ë: 'e',
  ì: 'i', í: 'i', î: 'i', ï: 'i',
  ò: 'o', ó: 'o', ô: 'o', õ: 'o', ö: 'o',
  ù: 'u', ú: 'u', û: 'u', ü: 'u',
  ñ: 'n', ç: 'c', ß: 'ss',
};

export function slugify(input: string, opts: SlugifyOptions = {}): string {
  const maxLen = opts.maxLen ?? 80;
  let s = input.toLowerCase();
  s = s.replace(/[àáâãäåèéêëìíîïòóôõöùúûüñçß]/g, (c) => ACCENTS[c] ?? c);
  s = s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/[^a-z0-9\s-]/g, '');
  s = s.replace(/[\s_]+/g, '-').replace(/-+/g, '-');
  s = s.replace(/^-+|-+$/g, '');
  if (s.length <= maxLen) return s;
  const cut = s.slice(0, maxLen);
  const lastHyphen = cut.lastIndexOf('-');
  return (lastHyphen > 0 ? cut.slice(0, lastHyphen) : cut).replace(/-+$/, '');
}
