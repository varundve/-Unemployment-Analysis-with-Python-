"use client"

import { useState, useEffect, useMemo } from "react"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Loader2, 
  Lightbulb, 
  AlertTriangle, 
  CheckCircle2, 
  TrendingUp, 
  TrendingDown,
  Building,
  TreesIcon,
  Target,
  ArrowRight,
  Sparkles,
  Zap,
  Shield
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import type { UnemploymentData } from "@/lib/types"

interface Insight {
  type: "warning" | "success" | "info"
  title: string
  description: string
  recommendation: string
  regions?: string[]
  metric?: string
}

export default function InsightsPage() {
  const [data, setData] = useState<UnemploymentData[]>([])
  const [loading, setLoading] = useState(true)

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
      setLoading(false)
    }

    fetchData()
  }, [])

  const insights = useMemo((): Insight[] => {
    if (data.length === 0) return []

    const insights: Insight[] = []
    const regions = [...new Set(data.map((d) => d.region))]

    const regionStats = regions.map((region) => {
      const regionData = data.filter((d) => d.region === region)
      const avgRate = regionData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / regionData.length
      const urbanData = regionData.filter((d) => d.area === "Urban")
      const ruralData = regionData.filter((d) => d.area === "Rural")
      const urbanAvg = urbanData.length > 0 ? urbanData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / urbanData.length : 0
      const ruralAvg = ruralData.length > 0 ? ruralData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / ruralData.length : 0
      
      return { region, avgRate, urbanAvg, ruralAvg, dataPoints: regionData.length }
    })

    const highUnemployment = regionStats.filter((r) => r.avgRate > 15).sort((a, b) => b.avgRate - a.avgRate)
    if (highUnemployment.length > 0) {
      insights.push({
        type: "warning",
        title: "Critical Unemployment Levels Detected",
        description: `${highUnemployment.length} region(s) show unemployment rates above 15%, indicating a severe employment crisis requiring immediate intervention.`,
        recommendation: "Implement emergency employment programs, skill development initiatives, and attract investments to these regions through policy incentives.",
        regions: highUnemployment.slice(0, 5).map((r) => r.region),
        metric: `Highest: ${highUnemployment[0].avgRate.toFixed(2)}%`,
      })
    }

    const lowUnemployment = regionStats.filter((r) => r.avgRate < 5).sort((a, b) => a.avgRate - b.avgRate)
    if (lowUnemployment.length > 0) {
      insights.push({
        type: "success",
        title: "Low Unemployment Success Stories",
        description: `${lowUnemployment.length} region(s) maintain unemployment below 5%, serving as models for economic development and employment generation.`,
        recommendation: "Study and replicate the economic policies, industrial mix, and skill development programs from these successful regions.",
        regions: lowUnemployment.slice(0, 5).map((r) => r.region),
        metric: `Lowest: ${lowUnemployment[0].avgRate.toFixed(2)}%`,
      })
    }

    const urbanRuralGap = regionStats.filter((r) => Math.abs(r.urbanAvg - r.ruralAvg) > 5)
    if (urbanRuralGap.length > 0) {
      const urbanHigher = urbanRuralGap.filter((r) => r.urbanAvg > r.ruralAvg)
      const ruralHigher = urbanRuralGap.filter((r) => r.ruralAvg > r.urbanAvg)
      
      if (urbanHigher.length > 0) {
        insights.push({
          type: "info",
          title: "Urban Employment Challenge",
          description: `${urbanHigher.length} region(s) show significantly higher urban unemployment than rural, suggesting urban job market saturation or skill mismatches.`,
          recommendation: "Focus on urban skill development, promote remote work opportunities, and develop suburban industrial zones to distribute employment.",
          regions: urbanHigher.slice(0, 3).map((r) => r.region),
        })
      }
      
      if (ruralHigher.length > 0) {
        insights.push({
          type: "info",
          title: "Rural Employment Gap",
          description: `${ruralHigher.length} region(s) show significantly higher rural unemployment, indicating agricultural distress or lack of rural industries.`,
          recommendation: "Invest in agri-tech, food processing industries, and rural infrastructure. Promote rural entrepreneurship and cottage industries.",
          regions: ruralHigher.slice(0, 3).map((r) => r.region),
        })
      }
    }

    const sortedData = [...data].sort((a, b) => a.date.localeCompare(b.date))
    const firstHalf = sortedData.slice(0, Math.floor(sortedData.length / 2))
    const secondHalf = sortedData.slice(Math.floor(sortedData.length / 2))
    
    const firstHalfAvg = firstHalf.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / firstHalf.length
    const secondHalfAvg = secondHalf.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / secondHalf.length
    
    if (secondHalfAvg > firstHalfAvg + 2) {
      insights.push({
        type: "warning",
        title: "Rising Unemployment Trend",
        description: `Overall unemployment has increased by ${(secondHalfAvg - firstHalfAvg).toFixed(2)} percentage points over the study period.`,
        recommendation: "Accelerate job creation programs, provide fiscal stimulus to labor-intensive sectors, and expand social safety nets.",
        metric: `Change: +${(secondHalfAvg - firstHalfAvg).toFixed(2)}%`,
      })
    } else if (secondHalfAvg < firstHalfAvg - 2) {
      insights.push({
        type: "success",
        title: "Declining Unemployment Trend",
        description: `Overall unemployment has decreased by ${(firstHalfAvg - secondHalfAvg).toFixed(2)} percentage points over the study period.`,
        recommendation: "Continue current economic policies while focusing on quality of employment and wage growth.",
        metric: `Change: -${(firstHalfAvg - secondHalfAvg).toFixed(2)}%`,
      })
    }

    const avgLabourParticipation = data.reduce((a, b) => a + b.estimated_labour_participation_rate, 0) / data.length
    if (avgLabourParticipation < 40) {
      insights.push({
        type: "warning",
        title: "Low Labour Force Participation",
        description: `Average labour participation rate of ${avgLabourParticipation.toFixed(2)}% is below optimal levels, indicating discouraged workers or structural barriers.`,
        recommendation: "Address barriers to workforce entry including childcare, transportation, and discrimination. Implement active labour market policies.",
        metric: `Avg: ${avgLabourParticipation.toFixed(2)}%`,
      })
    }

    return insights
  }, [data])

  const policyRecommendations = useMemo(() => {
    if (data.length === 0) return []

    const avgUnemployment = data.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / data.length
    
    const recommendations = [
      {
        category: "Immediate Actions",
        icon: AlertTriangle,
        color: "from-destructive to-chart-4",
        bgColor: "from-destructive/10 to-chart-4/10",
        items: [
          "Launch emergency employment guarantee schemes in high-unemployment regions",
          "Provide direct cash transfers to unemployed workers for skill training",
          "Create public works programs for infrastructure development",
        ],
      },
      {
        category: "Medium-term Strategies",
        icon: Target,
        color: "from-primary to-accent",
        bgColor: "from-primary/10 to-accent/10",
        items: [
          "Establish industry-academia partnerships for relevant skill development",
          "Incentivize MSME sector through credit guarantees and tax benefits",
          "Develop region-specific industrial policies based on local strengths",
        ],
      },
      {
        category: "Long-term Reforms",
        icon: TrendingUp,
        color: "from-accent to-chart-3",
        bgColor: "from-accent/10 to-chart-3/10",
        items: [
          "Reform education curriculum to align with future job market needs",
          "Invest in digital infrastructure for remote work opportunities",
          "Create special economic zones in high-unemployment regions",
        ],
      },
    ]

    if (avgUnemployment > 10) {
      recommendations[0].items.push("Declare employment emergency in critically affected states")
    }

    return recommendations
  }, [data])

  const keyStats = useMemo(() => {
    if (data.length === 0) return null

    const regions = [...new Set(data.map((d) => d.region))]
    const avgUnemployment = data.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / data.length
    const urbanData = data.filter((d) => d.area === "Urban")
    const ruralData = data.filter((d) => d.area === "Rural")
    const urbanAvg = urbanData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / urbanData.length
    const ruralAvg = ruralData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / ruralData.length

    const regionStats = regions.map((region) => {
      const regionData = data.filter((d) => d.region === region)
      return {
        region,
        avgRate: regionData.reduce((a, b) => a + b.estimated_unemployment_rate, 0) / regionData.length,
      }
    }).sort((a, b) => b.avgRate - a.avgRate)

    return {
      avgUnemployment,
      urbanAvg,
      ruralAvg,
      highestRegion: regionStats[0],
      lowestRegion: regionStats[regionStats.length - 1],
      totalRegions: regions.length,
    }
  }, [data])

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
            <p className="text-muted-foreground font-medium">Loading insights...</p>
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
              <Lightbulb className="h-12 w-12 text-primary" />
            </div>
            <h2 className="mb-3 text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">No Data for Insights</h2>
            <p className="mb-8 text-muted-foreground max-w-md">
              Upload unemployment data to generate policy insights.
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Policy Insights</h1>
          <p className="mt-2 text-muted-foreground">
            Data-driven recommendations for addressing unemployment challenges
          </p>
        </div>

        {/* Key Statistics Summary */}
        {keyStats && (
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-2 border-primary/20 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden transition-all hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">National Average</p>
                </div>
                <p className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{keyStats.avgUnemployment.toFixed(2)}%</p>
                <p className="mt-1 text-xs text-muted-foreground">Across {keyStats.totalRegions} regions</p>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-chart-5/20 bg-gradient-to-br from-card via-card to-chart-5/5 overflow-hidden transition-all hover:scale-[1.02]">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center shadow-lg shadow-chart-5/30">
                  <Building className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Urban Unemployment</p>
                  <p className="text-2xl font-bold text-foreground">{keyStats.urbanAvg.toFixed(2)}%</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-accent/20 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden transition-all hover:scale-[1.02]">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center shadow-lg shadow-accent/30">
                  <TreesIcon className="h-7 w-7 text-white" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Rural Unemployment</p>
                  <p className="text-2xl font-bold text-foreground">{keyStats.ruralAvg.toFixed(2)}%</p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-chart-3/20 bg-gradient-to-br from-card via-card to-chart-3/5 overflow-hidden transition-all hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Urban-Rural Gap</p>
                    <p className="text-2xl font-bold text-foreground">
                      {Math.abs(keyStats.urbanAvg - keyStats.ruralAvg).toFixed(2)}%
                    </p>
                  </div>
                  {keyStats.urbanAvg > keyStats.ruralAvg ? (
                    <Badge className="bg-gradient-to-r from-destructive to-chart-4 text-white border-0 shadow-lg shadow-destructive/30">Urban Higher</Badge>
                  ) : (
                    <Badge className="bg-gradient-to-r from-accent to-chart-3 text-white border-0 shadow-lg shadow-accent/30">Rural Higher</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="insights" className="space-y-6">
          <TabsList className="bg-card/50 backdrop-blur border-2 border-border/50 p-1.5 rounded-full">
            <TabsTrigger value="insights" className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white">Key Insights</TabsTrigger>
            <TabsTrigger value="recommendations" className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white">Policy Recommendations</TabsTrigger>
            <TabsTrigger value="regional" className="rounded-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white">Regional Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="insights" className="space-y-6">
            {insights.length === 0 ? (
              <Card className="border-2 border-muted">
                <CardContent className="py-12 text-center">
                  <Lightbulb className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No significant insights detected in the current dataset.</p>
                </CardContent>
              </Card>
            ) : (
              insights.map((insight, index) => (
                <Card key={index} className={`border-2 overflow-hidden ${
                  insight.type === "warning" ? "border-destructive/20 bg-gradient-to-br from-card via-card to-destructive/5" :
                  insight.type === "success" ? "border-accent/20 bg-gradient-to-br from-card via-card to-accent/5" :
                  "border-primary/20 bg-gradient-to-br from-card via-card to-primary/5"
                }`}>
                  <CardHeader className={`border-b border-border/50 ${
                    insight.type === "warning" ? "bg-gradient-to-r from-destructive/5 to-transparent" :
                    insight.type === "success" ? "bg-gradient-to-r from-accent/5 to-transparent" :
                    "bg-gradient-to-r from-primary/5 to-transparent"
                  }`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {insight.type === "warning" ? (
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-destructive to-chart-4 flex items-center justify-center shadow-lg shadow-destructive/30">
                            <AlertTriangle className="h-5 w-5 text-white" />
                          </div>
                        ) : insight.type === "success" ? (
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center shadow-lg shadow-accent/30">
                            <CheckCircle2 className="h-5 w-5 text-white" />
                          </div>
                        ) : (
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                            <Lightbulb className="h-5 w-5 text-white" />
                          </div>
                        )}
                        <CardTitle className="text-lg text-foreground">{insight.title}</CardTitle>
                      </div>
                      {insight.metric && (
                        <Badge className={`shadow-lg ${
                          insight.type === "warning" 
                            ? "bg-gradient-to-r from-destructive to-chart-4 text-white border-0 shadow-destructive/30" 
                            : insight.type === "success" 
                            ? "bg-gradient-to-r from-accent to-chart-3 text-white border-0 shadow-accent/30" 
                            : "bg-gradient-to-r from-primary to-accent text-white border-0 shadow-primary/30"
                        }`}>
                          {insight.metric}
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="mt-2">{insight.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {insight.regions && insight.regions.length > 0 && (
                      <div className="mb-4">
                        <p className="mb-2 text-sm font-semibold text-foreground">Affected Regions:</p>
                        <div className="flex flex-wrap gap-2">
                          {insight.regions.map((region) => (
                            <Badge key={region} variant="outline" className="bg-gradient-to-r from-muted/50 to-muted/30 border-border/50">
                              {region}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 p-5 border border-border/50">
                      <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                        <Shield className="h-4 w-4 text-primary" />
                        Recommendation
                      </p>
                      <p className="mt-2 text-sm text-muted-foreground">{insight.recommendation}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-6">
            {policyRecommendations.map((section, index) => {
              const Icon = section.icon
              return (
                <Card key={index} className={`border-2 overflow-hidden bg-gradient-to-br from-card via-card ${section.bgColor}`}>
                  <CardHeader className="border-b border-border/50 bg-gradient-to-r from-transparent to-transparent">
                    <CardTitle className="flex items-center gap-3 text-foreground">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${section.color} shadow-lg`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      {section.category}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-4">
                      {section.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-muted/30 to-transparent hover:from-primary/5 hover:to-accent/5 transition-colors">
                          <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${section.color}`}>
                            <ArrowRight className="h-3 w-3 text-white" />
                          </div>
                          <span className="text-muted-foreground">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </TabsContent>

          <TabsContent value="regional" className="space-y-6">
            {keyStats && (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="border-2 border-destructive/20 bg-gradient-to-br from-card via-card to-destructive/5 overflow-hidden">
                  <CardHeader className="border-b border-border/50 bg-gradient-to-r from-destructive/5 to-transparent">
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-destructive to-chart-4 flex items-center justify-center shadow-lg shadow-destructive/30">
                        <TrendingUp className="h-5 w-5 text-white" />
                      </div>
                      Highest Unemployment
                    </CardTitle>
                    <CardDescription>Region requiring most urgent attention</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-destructive/10 to-chart-4/10 border border-destructive/20">
                      <span className="text-xl font-bold text-foreground">{keyStats.highestRegion.region}</span>
                      <Badge className="text-lg bg-gradient-to-r from-destructive to-chart-4 text-white border-0 shadow-lg shadow-destructive/30 px-4 py-1">
                        {keyStats.highestRegion.avgRate.toFixed(2)}%
                      </Badge>
                    </div>
                    <div className="mt-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 p-4 border border-border/50">
                      <p className="text-sm font-semibold text-foreground mb-2">Priority Actions:</p>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-destructive" />
                          Emergency employment generation programs
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-chart-4" />
                          Skill development and vocational training
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-chart-3" />
                          Industrial investment attraction
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2 border-accent/20 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden">
                  <CardHeader className="border-b border-border/50 bg-gradient-to-r from-accent/5 to-transparent">
                    <CardTitle className="flex items-center gap-2 text-foreground">
                      <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center shadow-lg shadow-accent/30">
                        <TrendingDown className="h-5 w-5 text-white" />
                      </div>
                      Lowest Unemployment
                    </CardTitle>
                    <CardDescription>Model region for best practices</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-accent/10 to-chart-3/10 border border-accent/20">
                      <span className="text-xl font-bold text-foreground">{keyStats.lowestRegion.region}</span>
                      <Badge className="text-lg bg-gradient-to-r from-accent to-chart-3 text-white border-0 shadow-lg shadow-accent/30 px-4 py-1">
                        {keyStats.lowestRegion.avgRate.toFixed(2)}%
                      </Badge>
                    </div>
                    <div className="mt-4 rounded-xl bg-gradient-to-br from-muted/50 to-muted/30 p-4 border border-border/50">
                      <p className="text-sm font-semibold text-foreground mb-2">Success Factors to Study:</p>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                          Economic policies and governance model
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-chart-3" />
                          Industrial and service sector mix
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          Education and skill development ecosystem
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
