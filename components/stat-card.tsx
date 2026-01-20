import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
  gradient?: "primary" | "accent" | "chart-3" | "chart-4" | "chart-5"
}

const gradientClasses = {
  primary: "from-primary/20 via-primary/10 to-transparent border-primary/20",
  accent: "from-accent/20 via-accent/10 to-transparent border-accent/20",
  "chart-3": "from-chart-3/20 via-chart-3/10 to-transparent border-chart-3/20",
  "chart-4": "from-chart-4/20 via-chart-4/10 to-transparent border-chart-4/20",
  "chart-5": "from-chart-5/20 via-chart-5/10 to-transparent border-chart-5/20",
}

const iconClasses = {
  primary: "bg-gradient-to-br from-primary to-primary/70 text-white shadow-lg shadow-primary/30",
  accent: "bg-gradient-to-br from-accent to-accent/70 text-white shadow-lg shadow-accent/30",
  "chart-3": "bg-gradient-to-br from-chart-3 to-chart-3/70 text-white shadow-lg shadow-chart-3/30",
  "chart-4": "bg-gradient-to-br from-chart-4 to-chart-4/70 text-white shadow-lg shadow-chart-4/30",
  "chart-5": "bg-gradient-to-br from-chart-5 to-chart-5/70 text-white shadow-lg shadow-chart-5/30",
}

export function StatCard({ title, value, description, icon: Icon, trend, className, gradient = "primary" }: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden border-2 bg-gradient-to-br transition-all hover:shadow-lg hover:scale-[1.02]", gradientClasses[gradient], className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground">{description}</p>
            )}
            {trend && (
              <p className={cn(
                "text-sm font-semibold",
                trend.isPositive ? "text-accent" : "text-destructive"
              )}>
                {trend.isPositive ? "+" : ""}{trend.value}% from previous period
              </p>
            )}
          </div>
          <div className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl", iconClasses[gradient])}>
            <Icon className="h-7 w-7" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
