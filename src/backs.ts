// Made by tools/make_backs.py. The first is the default.
export interface Back { id: string; name: string; note: string }
export const BACKS: Back[] = [
  { id: 'stemma', name: 'Stemma', note: 'Arms of the Province of Brescia' },
  { id: 'mosaico', name: 'Mosaico', note: 'Roman mosaic floor' },
  { id: 'duomo', name: 'Duomo Vecchio', note: 'The round Old Cathedral' },
  { id: 'foro', name: 'Foro', note: 'The forum of Roman Brixia' },
  { id: 'teatro', name: 'Teatro', note: 'The Roman theater' },
  { id: 'vittoria', name: 'Vittoria', note: 'The Winged Victory' },
  { id: 'desiderio', name: 'Desiderio', note: 'The jewelled cross in Santa Giulia' },
  { id: 'organo', name: 'Organo', note: 'The organ of San Giuseppe' },
  { id: 'orologio', name: 'Orologio', note: 'The clock of Piazza della Loggia' },
  { id: 'loggia', name: 'Loggia', note: 'Palazzo della Loggia, the town hall' },
  { id: 'garda', name: 'Garda', note: 'Sirmione castle on Lake Garda' },
  { id: 'symbol', name: 'Symbol', note: 'The glass tower of modern Brescia' },
];
export const backUrl = (id: string) => new URL(`${import.meta.env.BASE_URL}backs/${id}.webp`, document.baseURI).href;
