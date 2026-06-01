/**
 * @typedef {{ crudeSpike: number, usSlowdown: number, chinaDisruption: number, inrFalls: number, defencePush: number, aiDisruption: number }} DimScores
 * @typedef {{ id: string, name: string, sector: string, scores: DimScores }} StockEntry
 */

// Scores range from -10 (severely hurt) to +10 (strongly benefits). 0 = no exposure.

/** @type {StockEntry[]} */
export const STOCKS = [
  { id: 'HPCL',       name: 'HPCL',          sector: 'Oil Marketing',    scores: { crudeSpike: -8, usSlowdown:  0, chinaDisruption:  0, inrFalls: -6, defencePush:  0, aiDisruption:  0 } },
  { id: 'BPCL',       name: 'BPCL',          sector: 'Oil Marketing',    scores: { crudeSpike: -8, usSlowdown:  0, chinaDisruption:  0, inrFalls: -6, defencePush:  0, aiDisruption:  0 } },
  { id: 'ONGC',       name: 'ONGC',          sector: 'Upstream Oil',     scores: { crudeSpike: +8, usSlowdown:  0, chinaDisruption:  0, inrFalls: +3, defencePush:  0, aiDisruption:  0 } },
  { id: 'RELIANCE',   name: 'Reliance',      sector: 'Conglomerate',     scores: { crudeSpike: +3, usSlowdown:  0, chinaDisruption: -2, inrFalls: +1, defencePush:  0, aiDisruption:  0 } },
  { id: 'INFY',       name: 'Infosys',       sector: 'IT Services',      scores: { crudeSpike:  0, usSlowdown: -7, chinaDisruption:  0, inrFalls: +6, defencePush:  0, aiDisruption: -5 } },
  { id: 'TCS',        name: 'TCS',           sector: 'IT Services',      scores: { crudeSpike:  0, usSlowdown: -7, chinaDisruption:  0, inrFalls: +6, defencePush:  0, aiDisruption: -5 } },
  { id: 'WIPRO',      name: 'Wipro',         sector: 'IT Services',      scores: { crudeSpike:  0, usSlowdown: -7, chinaDisruption:  0, inrFalls: +6, defencePush:  0, aiDisruption: -6 } },
  { id: 'SUNPHARMA',  name: 'Sun Pharma',    sector: 'Pharma',           scores: { crudeSpike:  0, usSlowdown: -2, chinaDisruption: -7, inrFalls: +5, defencePush:  0, aiDisruption:  0 } },
  { id: 'DIVISLAB',   name: "Divi's Labs",   sector: 'Pharma',           scores: { crudeSpike:  0, usSlowdown: -2, chinaDisruption: -7, inrFalls: +5, defencePush:  0, aiDisruption:  0 } },
  { id: 'HAL',        name: 'HAL',           sector: 'Defence',          scores: { crudeSpike:  0, usSlowdown:  0, chinaDisruption:  0, inrFalls:  0, defencePush: +8, aiDisruption:  0 } },
  { id: 'BEL',        name: 'BEL',           sector: 'Defence',          scores: { crudeSpike:  0, usSlowdown:  0, chinaDisruption: +2, inrFalls:  0, defencePush: +8, aiDisruption:  0 } },
  { id: 'ASIANPAINT', name: 'Asian Paints',  sector: 'Paints',           scores: { crudeSpike: -7, usSlowdown:  0, chinaDisruption: -2, inrFalls: -5, defencePush:  0, aiDisruption:  0 } },
  { id: 'INDIGO',     name: 'IndiGo',        sector: 'Aviation',         scores: { crudeSpike: -8, usSlowdown:  0, chinaDisruption:  0, inrFalls: -7, defencePush:  0, aiDisruption:  0 } },
  { id: 'HDFCBANK',   name: 'HDFC Bank',     sector: 'Banking',          scores: { crudeSpike:  0, usSlowdown: -2, chinaDisruption:  0, inrFalls: -2, defencePush:  0, aiDisruption:  0 } },
  { id: 'DIXON',      name: 'Dixon',         sector: 'Electronics/EMS',  scores: { crudeSpike:  0, usSlowdown:  0, chinaDisruption: +4, inrFalls: -4, defencePush:  0, aiDisruption: +4 } },
  { id: 'TATAPOWER',  name: 'Tata Power',    sector: 'Power',            scores: { crudeSpike: +2, usSlowdown:  0, chinaDisruption:  0, inrFalls:  0, defencePush:  0, aiDisruption: +6 } },
  { id: 'LT',         name: 'L&T',           sector: 'Capital Goods',    scores: { crudeSpike: -2, usSlowdown:  0, chinaDisruption:  0, inrFalls:  0, defencePush: +4, aiDisruption: +2 } },
  { id: 'ULTRACEMCO', name: 'UltraTech',     sector: 'Cement',           scores: { crudeSpike: -5, usSlowdown:  0, chinaDisruption:  0, inrFalls: -2, defencePush:  0, aiDisruption:  0 } },
  { id: 'COALINDIA',  name: 'Coal India',    sector: 'Mining',           scores: { crudeSpike: +4, usSlowdown:  0, chinaDisruption:  0, inrFalls: +2, defencePush:  0, aiDisruption: +2 } },
  { id: 'KEI',        name: 'KEI Industries',sector: 'Cables',           scores: { crudeSpike:  0, usSlowdown:  0, chinaDisruption:  0, inrFalls: -2, defencePush:  0, aiDisruption: +5 } },
]

/** @type {Record<string, StockEntry>} */
export const STOCK_MAP = Object.fromEntries(STOCKS.map(s => [s.id, s]))
