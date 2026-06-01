export type StockEntry = {
  symbol: string
  direction: 'up' | 'down'
}

export type EventData = {
  bearishSectors: string[]
  bullishSectors: string[]
  keyStocks: StockEntry[]
}

export const EVENT_TYPES = [
  'Middle East Conflict',
  'US Fed Action',
  'China-Taiwan Conflict',
  'Russia-Ukraine',
  'INR Depreciation',
  'US-China Trade War',
  'Global Recession',
  'India Budget/Policy',
  'AI/Tech Disruption',
] as const

export type EventType = (typeof EVENT_TYPES)[number]

export const knowledgeGraph: Record<EventType, EventData> = {
  'Middle East Conflict': {
    bearishSectors: ['Aviation', 'Paints', 'Chemicals', 'FMCG', 'Auto', 'OMCs', 'Cement', 'Logistics'],
    bullishSectors: ['Upstream Oil', 'Defense', 'Shipping', 'Renewables'],
    keyStocks: [
      { symbol: 'ONGC', direction: 'up' },
      { symbol: 'Oil India', direction: 'up' },
      { symbol: 'Reliance', direction: 'up' },
      { symbol: 'BEL', direction: 'up' },
      { symbol: 'HAL', direction: 'up' },
      { symbol: 'IndiGo', direction: 'down' },
      { symbol: 'Asian Paints', direction: 'down' },
      { symbol: 'MRPL', direction: 'down' },
    ],
  },

  'US Fed Action': {
    bearishSectors: ['IT Valuation', 'NBFCs', 'Real Estate', 'Midcaps'],
    bullishSectors: ['Banks (CASA)', 'Pharma', 'Dollar Earners'],
    keyStocks: [
      { symbol: 'HDFC Bank', direction: 'up' },
      { symbol: 'Bajaj Finance', direction: 'down' },
      { symbol: 'Infosys', direction: 'down' },
      { symbol: 'TCS', direction: 'down' },
      { symbol: "Divi's Labs", direction: 'up' },
    ],
  },

  'China-Taiwan Conflict': {
    bearishSectors: ['Electronics Assemblers', 'Auto Ancillaries', 'Consumer Durables', 'Pharma (API)'],
    bullishSectors: ['EMS Manufacturing', 'Defense', 'Capital Goods', 'Specialty Chemicals'],
    keyStocks: [
      { symbol: 'Dixon', direction: 'up' },
      { symbol: 'Kaynes', direction: 'up' },
      { symbol: 'BEL', direction: 'up' },
      { symbol: 'CG Power', direction: 'up' },
      { symbol: 'Sun Pharma', direction: 'down' },
      { symbol: "Divi's", direction: 'down' },
    ],
  },

  'Russia-Ukraine': {
    bearishSectors: ['FMCG', 'Fertilizer Producers', 'Consumption'],
    bullishSectors: ['Refiners', 'Defense', 'PSU Energy', 'Shipping'],
    keyStocks: [
      { symbol: 'Reliance', direction: 'up' },
      { symbol: 'IOC', direction: 'up' },
      { symbol: 'BPCL', direction: 'up' },
      { symbol: 'GAIL', direction: 'up' },
      { symbol: 'Cochin Shipyard', direction: 'up' },
      { symbol: 'Coromandel', direction: 'down' },
    ],
  },

  'INR Depreciation': {
    bearishSectors: ['Aviation', 'Consumer Electronics', 'Paints', 'OMCs'],
    bullishSectors: ['IT Services', 'Pharma Exporters', 'Textile Exporters', 'Chemical Exporters'],
    keyStocks: [
      { symbol: 'Infosys', direction: 'up' },
      { symbol: 'TCS', direction: 'up' },
      { symbol: 'Sun Pharma', direction: 'up' },
      { symbol: 'Aurobindo', direction: 'up' },
      { symbol: 'IndiGo', direction: 'down' },
      { symbol: 'Asian Paints', direction: 'down' },
    ],
  },

  'US-China Trade War': {
    bearishSectors: ['Steel', 'Pharma Pricing'],
    bullishSectors: ['EMS', 'Textiles', 'Chemicals', 'PLI Beneficiaries'],
    keyStocks: [
      { symbol: 'Dixon', direction: 'up' },
      { symbol: 'Tata Elxsi', direction: 'up' },
      { symbol: 'Welspun', direction: 'up' },
      { symbol: 'Grasim', direction: 'up' },
    ],
  },

  'Global Recession': {
    bearishSectors: ['IT Services', 'Metal Exporters', 'Shipping'],
    bullishSectors: ['FMCG', 'Pharma', 'Banks', 'Domestic Consumption'],
    keyStocks: [
      { symbol: 'HUL', direction: 'up' },
      { symbol: 'ITC', direction: 'up' },
      { symbol: 'Nestle', direction: 'up' },
      { symbol: 'TCS', direction: 'down' },
      { symbol: 'HDFC Bank', direction: 'up' },
    ],
  },

  'India Budget/Policy': {
    bearishSectors: ['Consumption (GST risk)', 'Private Capex'],
    bullishSectors: ['Infrastructure', 'Defense', 'PSU Banks', 'Railways', 'Renewables'],
    keyStocks: [
      { symbol: 'L&T', direction: 'up' },
      { symbol: 'BHEL', direction: 'up' },
      { symbol: 'NTPC', direction: 'up' },
      { symbol: 'Coal India', direction: 'up' },
      { symbol: 'SBI', direction: 'up' },
    ],
  },

  'AI/Tech Disruption': {
    bearishSectors: ['Traditional IT Services', 'BPO'],
    bullishSectors: ['Data Centres', 'Power Infrastructure', 'Semiconductors', 'Cables', 'Grid Equipment'],
    keyStocks: [
      { symbol: 'Infosys', direction: 'down' },
      { symbol: 'TCS', direction: 'down' },
      { symbol: 'Wipro', direction: 'down' },
      { symbol: 'Tata Power', direction: 'up' },
      { symbol: 'KEI Industries', direction: 'up' },
      { symbol: 'Polycab', direction: 'up' },
      { symbol: 'Dixon', direction: 'up' },
    ],
  },
}
