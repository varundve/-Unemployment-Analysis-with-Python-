"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { BarChart3, Upload, TrendingUp, Lightbulb, Home, Sparkles } from "lucide-react"

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/analysis", label: "Analysis", icon: TrendingUp },
  { href: "/insights", label: "Insights", icon: Lightbulb },
]

export function Navigation() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-gradient-to-r from-primary/5 via-accent/5 to-chart-5/5 backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-accent to-chart-5 shadow-lg shadow-primary/25 transition-transform group-hover:scale-105">
            <BarChart3 className="h-5 w-5 text-white" />
            <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-chart-3" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold bg-gradient-to-r from-primary via-accent to-chart-5 bg-clip-text text-transparent">UnemploymentIQ</span>
            <span className="text-[10px] text-muted-foreground -mt-1">India Analytics</span>
          </div>
        </Link>
        
        <nav className="hidden md:flex items-center gap-1 bg-card/50 rounded-full p-1.5 border border-border/50 shadow-sm">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <nav className="flex md:hidden items-center gap-1 bg-card/50 rounded-full p-1 border border-border/50">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-center rounded-full p-2.5 transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-r from-primary to-accent text-white shadow-md"
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
                title={item.label}
              >
                <Icon className="h-5 w-5" />
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
