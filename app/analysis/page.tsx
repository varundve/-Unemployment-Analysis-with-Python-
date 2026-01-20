"use client"

import { useState, useEffect, useMemo } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Loader2, TrendingUp, TrendingDown, Minus, MapPin, Sparkles, Activity, BarChart3 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { UnemploymentData } from "@/lib/types"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ScatterChart,
  Scatter,
  ZAxis,
  Line,
} from "recharts"

export default function AnalysisPage() {
  const [data, setData] = useState<UnemploymentData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRegion, setSelectedRegion] = useState<string>("all")
  const [comparisonRegion, setComparisonRegion] = useState<string>("none")
  const [regions, setRegions] = useState<string[]>([])

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient()
      const { data: rawData, error } = await supabase
        .from("unemployment_data")
        .select("*")
        .order("date", { ascending: true })

      if (error) {
        setLoading(false)
        return
      }

      setData(rawData || [])
      const uniqueRegions = [...new Set((rawData || []).map((d: UnemploymentData) => d.region))]
      setRegions(uniqueRegions)
      setLoading(false)
    }

    fetchData()
  }, [])

  const filteredData = useMemo(() => {
    if (selectedRegion === "all") return data
    return data.filter((d) => d.region === selectedRegion)
  }, [data, selectedRegion])

  const comparisonData = useMemo(() => {
    if (comparisonRegion === "none") return []
    return data.filter((d) => d.region === comparisonRegion)
  }, [data, comparisonRegion])

  const trendAnalysis = useMemo(() => {
    const monthlyData: Record<string, { rates: number[]; urban: number[]; rural: number[] }> = {}
    
    filteredData.forEach((d) => {
      const month = d.date.substring(0, 7)
      if (!monthlyData[month]) {
        monthlyData[month] = { rates: [], urban: [], rural: [] }
      }
      monthlyData[month].rates.push(d.estimated_unemployment_rate)
      if (d.area === "Urban") {
        monthlyData[month].urban.push(d.estimated_unemployment_rate)
      } else {
        monthlyData[month].rural.push(d.estimated_unemployment_rate)
      }
    })

    return Object.entries(monthlyData)
      .map(([month, values]) => ({
        month,
        avgRate: values.rates.reduce((a, b) => a + b, 0) / values.rates.length,
        urban: values.urban.length > 0 ? values.urban.reduce((a, b) => a + b, 0) / values.urban.length : 0,
        rural: values.rural.length > 0 ? values.rural.reduce((a, b) => a + b, 0) / values.rural.length : 0,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }, [filteredData])

  const comparisonTrend = useMemo(() => {
    if (comparisonRegion === "none") return []
    
    const monthlyData: Record<string, number[]> = {}
    comparisonData.forEach((d) => {
      const month = d.date.substring(0, 7)
      if (!monthlyData[month]) monthlyData[month] = []
      monthlyData[month].push(d.estimated_unemployment_rate)
    })

    return Object.entries(monthlyData)
      .map(([month, rates]) => ({
        month,
        comparisonRate: rates.reduce((a, b) => a + b, 0) / rates.length,
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
  }, [comparisonData, comparisonRegion])

  const mergedTrendData = useMemo(() => {
    if (comparisonRegion === "none") return trendAnalysis.map(t => ({ ...t, comparisonRate: null }))
    
    const comparisonMap = new Map(comparisonTrend.map(c => [c.month, c.comparisonRate]))
    return trendAnalysis.map(t => ({
      ...t,
      comparisonRate: comparisonMap.get(t.month) || null,
    }))
  }, [trendAnalysis, comparisonTrend, comparisonRegion])

  const correlationData = useMemo(() => {
    return filteredData.map((d) => ({
      unemployment: d.estimated_unemployment_rate,
      labour: d.estimated_labour_participation_rate,
      employed: d.estimated_employed / 1000000,
      region: d.region,
      area: d.area,
    }))
  }, [filteredData])

  const trendDirection = useMemo(() => {
    if (trendAnalysis.length < 2) return "stable"
    const recent = trendAnalysis.slice(-3)
    const older = trendAnalysis.slice(-6, -3)
    if (recent.length === 0 || older.length === 0) return "stable"
    
    const recentAvg = recent.reduce((a, b) => a + b.avgRate, 0) / recent.length
    const olderAvg = older.reduce((a, b) => a + b.avgRate, 0) / older.length
    
    if (recentAvg > olderAvg + 1) return "increasing"
    if (recentAvg < olderAvg - 1) return "decreasing"
    return "stable"
  }, [trendAnalysis])

  const regionalVariance = useMemo(() => {
    const regionStats = regions.map((region) => {
      const regionData = data.filter((d) => d.region === region)
      const rates = regionData.map((d) => d.estimated_unemployment_rate)
      const mean = rates.reduce((a, b) => a + b, 0) / rates.length
      const variance = rates.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / rates.length
      return {
        region,
        mean,
        variance,
        stdDev: Math.sqrt(variance),
        min: Math.min(...rates),
        max: Math.max(...rates),
      }
    }).filter(r => !isNaN(r.mean))

    return regionStats.sort((a, b) => b.variance - a.variance).slice(0, 10)
  }, [data, regions])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <Sparkles className="absolute -right-1 -top-1 h-5 w-5 text-accent animate-pulse" />
            </div>
            <p className="text-muted-foreground font-medium">Loading analysis...</p>
          </div>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-primary/20 to-accent/20">
              <TrendingUp className="h-12 w-12 text-primary" />
            </div>
            <h2 className="mb-3 text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">No Data for Analysis</h2>
            <p className="mb-8 text-muted-foreground max-w-md">
              Upload unemployment data to perform trend analysis.
            </p>
            <a
              href="/upload"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/30 hover:opacity-90 transition-opacity"
            >
              <Sparkles className="h-4 w-4" />
              Go to Upload Page
            </a>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Trend Analysis</h1>
            <p className="mt-2 text-muted-foreground">
              Deep dive into unemployment patterns and correlations
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="w-[200px] bg-card/50 backdrop-blur border-2 border-primary/20 focus:border-primary/50">
                <SelectValue placeholder="Primary Region" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                {regions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={comparisonRegion} onValueChange={setComparisonRegion}>
              <SelectTrigger className="w-[200px] bg-card/50 backdrop-blur border-2 border-accent/20 focus:border-accent/50">
                <SelectValue placeholder="Compare With" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Comparison</SelectItem>
                {regions.filter(r => r !== selectedRegion || selectedRegion === "all").map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Trend Summary */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <Card className={`border-2 overflow-hidden transition-all hover:scale-[1.02] ${
            trendDirection === "increasing" 
              ? "border-destructive/20 bg-gradient-to-br from-card via-card to-destructive/5" 
              : trendDirection === "decreasing"
              ? "border-accent/20 bg-gradient-to-br from-card via-card to-accent/5"
              : "border-muted bg-gradient-to-br from-card via-card to-muted/5"
          }`}>
            <CardContent className="flex items-center gap-4 p-6">
              {trendDirection === "increasing" ? (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-destructive to-chart-4 shadow-lg shadow-destructive/30">
                  <TrendingUp className="h-7 w-7 text-white" />
                </div>
              ) : trendDirection === "decreasing" ? (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-chart-3 shadow-lg shadow-accent/30">
                  <TrendingDown className="h-7 w-7 text-white" />
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-muted-foreground/50 to-muted-foreground/30 shadow-lg">
                  <Minus className="h-7 w-7 text-white" />
                </div>
              )}
              <div>
                <p className="text-sm text-muted-foreground font-medium">Overall Trend</p>
                <p className="text-xl font-bold capitalize text-foreground">{trendDirection}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-2 border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden transition-all hover:scale-[1.02]">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/30">
                <MapPin className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Regions Analyzed</p>
                <p className="text-xl font-bold text-foreground">
                  {selectedRegion === "all" ? regions.length : 1}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-2 border-accent/20 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden transition-all hover:scale-[1.02]">
            <CardContent className="flex items-center gap-4 p-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-chart-3 shadow-lg shadow-accent/30">
                <Activity className="h-7 w-7 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium">Data Points</p>
                <p className="text-xl font-bold text-foreground">{filteredData.length}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Urban vs Rural Trend */}
        <Card className="mb-8 border-2 border-primary/10 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
              Urban vs Rural Unemployment Trends
            </CardTitle>
            <CardDescription>
              Monthly comparison of unemployment rates between urban and rural areas
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mergedTrendData}>
                  <defs>
                    <linearGradient id="urbanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.6 0.26 280)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="oklch(0.6 0.26 280)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="ruralGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="oklch(0.65 0.22 165)" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="oklch(0.65 0.22 165)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.02 280)" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                  />
                  <YAxis 
                    tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "2px solid oklch(0.88 0.02 280)",
                      borderRadius: "12px",
                      color: "oklch(0.15 0.03 280)",
                      boxShadow: "0 10px 40px oklch(0.55 0.25 280 / 0.15)",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`]}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="urban"
                    name="Urban"
                    stroke="oklch(0.6 0.26 280)"
                    fill="url(#urbanGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="rural"
                    name="Rural"
                    stroke="oklch(0.65 0.22 165)"
                    fill="url(#ruralGrad)"
                    strokeWidth={2}
                  />
                  {comparisonRegion !== "none" && (
                    <Line
                      type="monotone"
                      dataKey="comparisonRate"
                      name={comparisonRegion}
                      stroke="oklch(0.6 0.24 25)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Correlation Analysis */}
        <Card className="mb-8 border-2 border-accent/10 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-accent/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
              Unemployment vs Labour Participation Correlation
            </CardTitle>
            <CardDescription>
              Scatter plot showing the relationship between unemployment rate and labour participation rate.
              Bubble size represents employed population.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.02 280)" />
                  <XAxis 
                    type="number" 
                    dataKey="unemployment" 
                    name="Unemployment Rate"
                    tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                    label={{ value: "Unemployment Rate (%)", position: "bottom", fill: "oklch(0.45 0.025 280)" }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="labour" 
                    name="Labour Participation"
                    tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                    label={{ value: "Labour Participation (%)", angle: -90, position: "left", fill: "oklch(0.45 0.025 280)" }}
                  />
                  <ZAxis type="number" dataKey="employed" range={[50, 400]} name="Employed (M)" />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      backgroundColor: "oklch(1 0 0)",
                      border: "2px solid oklch(0.88 0.02 280)",
                      borderRadius: "12px",
                      color: "oklch(0.15 0.03 280)",
                      boxShadow: "0 10px 40px oklch(0.55 0.25 280 / 0.15)",
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === "Employed (M)") return [`${value.toFixed(2)}M`, name]
                      return [`${value.toFixed(2)}%`, name]
                    }}
                  />
                  <Scatter 
                    data={correlationData.filter(d => d.area === "Urban")} 
                    fill="oklch(0.6 0.26 280)"
                    name="Urban"
                  />
                  <Scatter 
                    data={correlationData.filter(d => d.area === "Rural")} 
                    fill="oklch(0.65 0.22 165)"
                    name="Rural"
                  />
                  <Legend />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Regional Variance Analysis */}
        <Card className="border-2 border-chart-5/10 bg-gradient-to-br from-card via-card to-chart-5/5 overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-chart-5/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
              Regional Volatility Analysis
            </CardTitle>
            <CardDescription>
              Regions with highest unemployment rate variance (most volatile)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {regionalVariance.map((region, index) => (
                <div key={region.region} className="flex items-center gap-4 p-3 rounded-xl bg-gradient-to-r from-muted/30 to-transparent hover:from-primary/5 hover:to-accent/5 transition-colors">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white shadow-lg ${
                    index < 3 
                      ? "bg-gradient-to-br from-destructive to-chart-4 shadow-destructive/30" 
                      : "bg-gradient-to-br from-primary to-accent shadow-primary/30"
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-foreground">{region.region}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/30">
                          Avg: {region.mean.toFixed(2)}%
                        </Badge>
                        <Badge variant="secondary" className="bg-gradient-to-r from-accent/10 to-accent/5 text-accent border border-accent/30">
                          Range: {region.min.toFixed(1)}% - {region.max.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          index < 3 
                            ? "bg-gradient-to-r from-destructive via-chart-4 to-chart-3" 
                            : "bg-gradient-to-r from-primary via-accent to-chart-3"
                        }`}
                        style={{ width: `${Math.min((region.stdDev / 15) * 100, 100)}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Standard Deviation: <span className="font-semibold text-foreground">{region.stdDev.toFixed(2)}</span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
