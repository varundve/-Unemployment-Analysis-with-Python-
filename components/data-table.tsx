"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { UnemploymentData } from "@/lib/types"
import { TableIcon } from "lucide-react"

interface DataTableProps {
  data: UnemploymentData[]
  title?: string
}

export function DataTable({ data, title = "Recent Data" }: DataTableProps) {
  const displayData = data.slice(0, 20)

  return (
    <Card className="border-2 border-chart-5/10 bg-gradient-to-br from-card via-card to-chart-5/5 overflow-hidden">
      <CardHeader className="border-b border-border/50 bg-gradient-to-r from-chart-5/5 to-transparent">
        <CardTitle className="flex items-center gap-2 text-foreground">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center">
            <TableIcon className="h-4 w-4 text-white" />
          </div>
          {title}
          <Badge variant="secondary" className="ml-auto bg-gradient-to-r from-primary/10 to-accent/10 text-primary border border-primary/20">
            {data.length} records
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-muted/50 to-muted/30 hover:bg-muted/60">
                <TableHead className="font-semibold text-foreground">Region</TableHead>
                <TableHead className="font-semibold text-foreground">Date</TableHead>
                <TableHead className="font-semibold text-foreground">Area</TableHead>
                <TableHead className="text-right font-semibold text-foreground">Unemployment %</TableHead>
                <TableHead className="text-right font-semibold text-foreground">Employed</TableHead>
                <TableHead className="text-right font-semibold text-foreground">Labour Part. %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayData.map((row, index) => (
                <TableRow key={row.id || index} className="hover:bg-gradient-to-r hover:from-primary/5 hover:to-accent/5 transition-colors">
                  <TableCell className="font-medium text-foreground">{row.region}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(row.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge 
                      variant="outline" 
                      className={`font-medium ${
                        row.area === "Urban" 
                          ? "bg-gradient-to-r from-primary/10 to-primary/5 text-primary border-primary/30" 
                          : "bg-gradient-to-r from-accent/10 to-accent/5 text-accent border-accent/30"
                      }`}
                    >
                      {row.area}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className={`font-semibold ${
                      row.estimated_unemployment_rate > 15 
                        ? "text-destructive" 
                        : row.estimated_unemployment_rate > 10 
                        ? "text-chart-3" 
                        : "text-accent"
                    }`}>
                      {row.estimated_unemployment_rate.toFixed(2)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">{row.estimated_employed.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{row.estimated_labour_participation_rate.toFixed(2)}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {data.length > 20 && (
          <div className="border-t border-border/50 bg-gradient-to-r from-muted/30 to-muted/10 p-4 text-center">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-primary">20</span> of <span className="font-semibold text-primary">{data.length}</span> records
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
