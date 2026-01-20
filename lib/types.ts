export interface UnemploymentData {
  id?: number
  region: string
  date: string
  frequency: string
  estimated_unemployment_rate: number
  estimated_employed: number
  estimated_labour_participation_rate: number
  area: string
  created_at?: string
}

export interface RegionStats {
  region: string
  avgUnemploymentRate: number
  avgEmployed: number
  avgLabourParticipation: number
  dataPoints: number
}

export interface MonthlyTrend {
  month: string
  avgRate: number
  urban: number
  rural: number
}

export interface AreaComparison {
  area: string
  avgUnemploymentRate: number
  avgEmployed: number
}
