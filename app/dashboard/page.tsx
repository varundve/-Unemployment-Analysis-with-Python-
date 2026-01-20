"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { StatCard } from "@/components/stat-card"
import { DataTable } from "@/components/data-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, TrendingUp, MapPin, Activity, Loader2, Sparkles } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { UnemploymentData } from "@/lib/types"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"

const COLORS = [
  "oklch(0.6 0.26 280)",  // primary
  "oklch(0.65 0.22 165)", // accent
  "oklch(0.7 0.2 60)",    // chart-3
  "oklch(0.6 0.24 25)",   // chart-4
  "oklch(0.65 0.2 330)",  // chart-5
]

export default function DashboardPage() {
  const [data, setData] = useState<UnemploymentData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRegion, setSelectedRegion] = useState<string>("all")
  const [selectedArea, setSelectedArea] = useState<string>("all")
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

  // Filter data based on selections
  const filteredData = data.filter((d) => {
    if (selectedRegion !== "all" && d.region !== selectedRegion) return false
    if (selectedArea !== "all" && d.area !== selectedArea) return false
    return true
  })

  // Calculate statistics
  const avgUnemploymentRate = filteredData.length > 0
    ? filteredData.reduce((acc, d) => acc + d.estimated_unemployment_rate, 0) / filteredData.length
    : 0

  const totalEmployed = filteredData.reduce((acc, d) => acc + d.estimated_employed, 0)
  
  const avgLabourParticipation = filteredData.length > 0
    ? filteredData.reduce((acc, d) => acc + d.estimated_labour_participation_rate, 0) / filteredData.length
    : 0

  // Prepare chart data - monthly trends
  const monthlyData = filteredData.reduce((acc, d) => {
    const month = d.date.substring(0, 7) // YYYY-MM
    if (!acc[month]) {
      acc[month] = { month, rates: [], employed: [] }
    }
    acc[month].rates.push(d.estimated_unemployment_rate)
    acc[month].employed.push(d.estimated_employed)
    return acc
  }, {} as Record<string, { month: string; rates: number[]; employed: number[] }>)

  const trendData = Object.values(monthlyData)
    .map((m) => ({
      month: m.month,
      avgRate: m.rates.reduce((a, b) => a + b, 0) / m.rates.length,
      totalEmployed: m.employed.reduce((a, b) => a + b, 0),
    }))
    .sort((a, b) => a.month.localeCompare(b.month))

  // Prepare area comparison data
  const areaData = [
    {
      name: "Urban",
      value: filteredData.filter((d) => d.area === "Urban").reduce((acc, d) => acc + d.estimated_unemployment_rate, 0) /
        (filteredData.filter((d) => d.area === "Urban").length || 1),
    },
    {
      name: "Rural",
      value: filteredData.filter((d) => d.area === "Rural").reduce((acc, d) => acc + d.estimated_unemployment_rate, 0) /
        (filteredData.filter((d) => d.area === "Rural").length || 1),
    },
  ]

  // Top 10 regions by unemployment rate - use all data for comparison
  const regionStats = regions.map((region) => {
    const regionData = data.filter((d) => d.region === region)
    const avgRate = regionData.length > 0
      ? regionData.reduce((acc, d) => acc + d.estimated_unemployment_rate, 0) / regionData.length
      : 0
    return {
      region,
      avgRate: Number(avgRate.toFixed(2)),
    }
  }).filter(r => r.avgRate > 0).sort((a, b) => b.avgRate - a.avgRate).slice(0, 10)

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
            <p className="text-muted-foreground font-medium">Loading dashboard...</p>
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
              <Activity className="h-12 w-12 text-primary" />
            </div>
            <h2 className="mb-3 text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">No Data Available</h2>
            <p className="mb-8 text-muted-foreground max-w-md">
              Upload unemployment data to see the dashboard visualizations and insights.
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
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Dashboard</h1>
            <p className="mt-2 text-muted-foreground">
              Overview of unemployment trends and statistics
            </p>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Select value={selectedRegion} onValueChange={setSelectedRegion}>
              <SelectTrigger className="w-[200px] bg-card/50 backdrop-blur border-2 border-primary/20 focus:border-primary/50">
                <SelectValue placeholder="Select Region" />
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
            
            <Select value={selectedArea} onValueChange={setSelectedArea}>
              <SelectTrigger className="w-[150px] bg-card/50 backdrop-blur border-2 border-accent/20 focus:border-accent/50">
                <SelectValue placeholder="Select Area" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Areas</SelectItem>
                <SelectItem value="Urban">Urban</SelectItem>
                <SelectItem value="Rural">Rural</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Avg Unemployment Rate"
            value={`${avgUnemploymentRate.toFixed(2)}%`}
            description="Across all selected data"
            icon={TrendingUp}
            gradient="primary"
          />
          <StatCard
            title="Total Employed"
            value={totalEmployed.toLocaleString()}
            description="Sum of employed individuals"
            icon={Users}
            gradient="accent"
          />
          <StatCard
            title="Labour Participation"
            value={`${avgLabourParticipation.toFixed(2)}%`}
            description="Average participation rate"
            icon={Activity}
            gradient="chart-3"
          />
          <StatCard
            title="Data Points"
            value={filteredData.length}
            description={`From ${regions.length} regions`}
            icon={MapPin}
            gradient="chart-5"
          />
        </div>

        {/* Charts Grid */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Unemployment Trend */}
          <Card className="border-2 border-primary/10 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                Unemployment Rate Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="oklch(0.6 0.26 280)" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="oklch(0.6 0.26 280)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.88 0.02 280)" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                      tickLine={{ stroke: "oklch(0.88 0.02 280)" }}
                    />
                    <YAxis 
                      tick={{ fill: "oklch(0.45 0.025 280)", fontSize: 12 }}
                      tickLine={{ stroke: "oklch(0.88 0.02 280)" }}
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
                      formatter={(value: number) => [`${value.toFixed(2)}%`, "Avg Rate"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="avgRate"
                      stroke="oklch(0.6 0.26 280)"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorRate)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Urban vs Rural */}
          <Card className="border-2 border-accent/10 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-accent/5 to-transparent">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center">
                  <MapPin className="h-4 w-4 text-white" />
                </div>
                Urban vs Rural Unemployment
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <defs>
                      <linearGradient id="urbanGradient" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="oklch(0.6 0.26 280)" />
                        <stop offset="100%" stopColor="oklch(0.65 0.22 165)" />
                      </linearGradient>
                      <linearGradient id="ruralGradient" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="oklch(0.65 0.22 165)" />
                        <stop offset="100%" stopColor="oklch(0.7 0.2 60)" />
                      </linearGradient>
                    </defs>
                    <Pie
                      data={areaData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={110}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value.toFixed(2)}%`}
                    >
                      <Cell fill="url(#urbanGradient)" />
                      <Cell fill="url(#ruralGradient)" />
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(1 0 0)",
                        border: "2px solid oklch(0.88 0.02 280)",
                        borderRadius: "12px",
                        color: "oklch(0.15 0.03 280)",
                        boxShadow: "0 10px 40px oklch(0.55 0.25 280 / 0.15)",
                      }}
                      formatter={(value: number) => [`${value.toFixed(2)}%`, "Avg Rate"]}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top Regions Bar Chart */}
        <Card className="mb-8 border-2 border-chart-3/10 bg-gradient-to-br from-card via-card to-chart-3/5 overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-chart-3/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-chart-3 to-chart-5 flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
              Top 10 Regions by Unemployment Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionStats} layout="vertical" margin={{ left: 100, right: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    type="number" 
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    tickFormatter={(v) => `${v}%`}
                    domain={[0, 'auto']}
                  />
                  <YAxis 
                    type="category" 
                    dataKey="region" 
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                    width={90}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "2px solid #e5e7eb",
                      borderRadius: "12px",
                      color: "#1f2937",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                    }}
                    formatter={(value: number) => [`${value.toFixed(2)}%`, "Avg Rate"]}
                  />
                  <Bar 
                    dataKey="avgRate" 
                    fill="#8b5cf6"
                    radius={[0, 8, 8, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <DataTable data={filteredData} title="Recent Unemployment Data" />
      </main>
    </div>
  )
}
