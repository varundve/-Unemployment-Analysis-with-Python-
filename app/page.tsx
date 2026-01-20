import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Upload, TrendingUp, Lightbulb, ArrowRight, Database, LineChart, Sparkles, Zap, Globe } from "lucide-react"
import Link from "next/link"

const features = [
  {
    icon: Upload,
    title: "CSV Data Upload",
    description: "Upload unemployment data from CSV files directly into the database for analysis.",
    href: "/upload",
    gradient: "from-primary to-accent",
    bgGradient: "from-primary/10 to-accent/10",
  },
  {
    icon: BarChart3,
    title: "Interactive Dashboard",
    description: "Visualize unemployment trends with interactive charts and real-time filtering.",
    href: "/dashboard",
    gradient: "from-accent to-chart-3",
    bgGradient: "from-accent/10 to-chart-3/10",
  },
  {
    icon: TrendingUp,
    title: "Trend Analysis",
    description: "Analyze regional and temporal trends with advanced statistical insights.",
    href: "/analysis",
    gradient: "from-chart-3 to-chart-5",
    bgGradient: "from-chart-3/10 to-chart-5/10",
  },
  {
    icon: Lightbulb,
    title: "Policy Insights",
    description: "Get AI-powered policy recommendations based on data patterns.",
    href: "/insights",
    gradient: "from-chart-5 to-primary",
    bgGradient: "from-chart-5/10 to-primary/10",
  },
]

const stats = [
  { label: "Regions Covered", value: "36", icon: Globe, color: "text-primary" },
  { label: "Data Points", value: "770+", icon: Database, color: "text-accent" },
  { label: "Years of Data", value: "2019-2020", icon: LineChart, color: "text-chart-3" },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-border/50 py-20 md:py-32">
          {/* Animated background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-primary/20 via-transparent to-transparent blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-gradient-to-br from-accent/20 via-transparent to-transparent blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-gradient-to-br from-chart-5/10 via-transparent to-transparent blur-3xl" />
          </div>
          
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-gradient-to-r from-primary/10 to-accent/10 px-5 py-2.5 text-sm font-medium text-primary shadow-lg shadow-primary/10">
                <Sparkles className="h-4 w-4 text-chart-3" />
                Unemployment Data Analysis Platform
                <Zap className="h-4 w-4 text-accent" />
              </div>
              <h1 className="mb-6 text-balance text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                <span className="bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Understand </span>
                <span className="bg-gradient-to-r from-primary via-accent to-chart-5 bg-clip-text text-transparent">Unemployment Trends</span>
                <span className="bg-gradient-to-r from-foreground/70 via-foreground to-foreground bg-clip-text text-transparent"> in India</span>
              </h1>
              <p className="mb-10 text-pretty text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
                A comprehensive dashboard for analyzing unemployment data across Indian states and regions. 
                Upload data, visualize trends, and gain actionable insights.
              </p>
              <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                <Button asChild size="lg" className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-lg shadow-primary/30 text-white border-0">
                  <Link href="/dashboard">
                    View Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="bg-card/50 backdrop-blur border-2 border-primary/30 hover:bg-primary/10 hover:border-primary/50">
                  <Link href="/upload">Upload Data</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-b border-border/50 py-16 bg-gradient-to-b from-muted/30 to-background">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 md:grid-cols-3">
              {stats.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <div key={stat.label} className="group flex items-center justify-center gap-5 rounded-2xl bg-card/50 backdrop-blur border border-border/50 p-6 transition-all hover:shadow-xl hover:shadow-primary/5 hover:scale-105">
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${index === 0 ? 'from-primary/20 to-primary/5' : index === 1 ? 'from-accent/20 to-accent/5' : 'from-chart-3/20 to-chart-3/5'} shadow-inner`}>
                      <Icon className={`h-8 w-8 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">{stat.value}</p>
                      <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-1/2 left-0 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-chart-5/10 via-transparent to-transparent blur-3xl" />
            <div className="absolute bottom-0 right-0 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-primary/10 via-transparent to-transparent blur-3xl" />
          </div>
          
          <div className="container mx-auto px-4">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold md:text-4xl">
                <span className="bg-gradient-to-r from-primary via-accent to-chart-5 bg-clip-text text-transparent">Platform Features</span>
              </h2>
              <p className="mx-auto max-w-2xl text-muted-foreground text-lg">
                Everything you need to analyze and understand unemployment patterns in India.
              </p>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <Card key={feature.title} className={`group relative overflow-hidden border-2 border-transparent bg-gradient-to-br ${feature.bgGradient} transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:border-primary/30`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-card via-card to-card/50" />
                    <CardHeader className="relative">
                      <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-lg transition-transform group-hover:scale-110`}>
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <CardTitle className="text-lg text-foreground">{feature.title}</CardTitle>
                      <CardDescription className="text-muted-foreground">{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="relative">
                      <Link 
                        href={feature.href}
                        className={`inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r ${feature.gradient} bg-clip-text text-transparent hover:gap-3 transition-all`}
                      >
                        Learn more
                        <ArrowRight className="h-4 w-4 text-primary" />
                      </Link>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="border-t border-border/50 py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-chart-5/5" />
          <div className="container mx-auto px-4 relative">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-6 inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-primary via-accent to-chart-5 shadow-xl shadow-primary/30">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h2 className="mb-4 text-3xl font-bold text-foreground">Ready to Analyze?</h2>
              <p className="mb-8 text-muted-foreground text-lg">
                Start by uploading your unemployment data or explore the pre-loaded dataset from India.
              </p>
              <Button asChild size="lg" className="bg-gradient-to-r from-primary via-accent to-chart-5 hover:opacity-90 shadow-xl shadow-primary/30 text-white border-0 px-8">
                <Link href="/upload">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">UnemploymentIQ</span>
          </div>
          <p className="text-sm text-muted-foreground">Built for academic research and policy analysis</p>
        </div>
      </footer>
    </div>
  )
}
