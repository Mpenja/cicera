export type TableId = 'lago' | 'solario' | 'botticino' | 'simona' | 'ferro' | 'mosaico';
/** Seamless textures in public/tables, made by tools/make_tables.py. `edge` is the colour around and under them. */
export const TABLES: { id: TableId; name: string; note: string; edge: string }[] = [
  { id: 'lago', name: 'Lago', note: 'Damask in lake turquoise', edge: '#0b3f4d' }, { id: 'solario', name: 'Solario', note: 'Painted night sky', edge: '#101d47' },
  { id: 'botticino', name: 'Botticino', note: 'Marble from the hills', edge: '#4a3a28' }, { id: 'simona', name: 'Simona', note: 'Carved violet stone', edge: '#3a2128' },
  { id: 'ferro', name: 'Ferro', note: 'Hammered iron', edge: '#1b2329' }, { id: 'mosaico', name: 'Mosaico', note: 'Roman mosaic floor', edge: '#1a212b' },
];
export const tableById = (id: string) => TABLES.find(t => t.id === id) ?? TABLES[0]!;
export const tableUrl = (id: string) => new URL(`${import.meta.env.BASE_URL}tables/${id}.webp`, document.baseURI).href;
