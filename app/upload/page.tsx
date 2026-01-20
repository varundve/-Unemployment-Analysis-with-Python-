"use client"

import React from "react"

import { useState, useCallback } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Upload, FileText, CheckCircle2, AlertCircle, Database, Loader2, Sparkles, CloudUpload, FileSpreadsheet } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface UploadStatus {
  status: "idle" | "parsing" | "uploading" | "success" | "error"
  message: string
  progress: number
  totalRows?: number
  uploadedRows?: number
}

export default function UploadPage() {
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>({
    status: "idle",
    message: "Drag and drop a CSV file or click to browse",
    progress: 0,
  })
  const [isDragging, setIsDragging] = useState(false)

  const parseCSV = (text: string) => {
    const lines = text.trim().split("\n")
    const data = []
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue
      
      const values = line.split(",").map(v => v.trim().replace(/"/g, ""))
      
      if (values.length >= 6 && values[0]) {
        const dateStr = values[1].trim()
        let parsedDate: Date
        
        const dateParts = dateStr.split(/[-/]/)
        if (dateParts.length === 3) {
          const day = Number.parseInt(dateParts[0])
          const month = Number.parseInt(dateParts[1]) - 1
          const year = Number.parseInt(dateParts[2])
          parsedDate = new Date(year, month, day)
        } else {
          parsedDate = new Date(dateStr)
        }

        if (Number.isNaN(parsedDate.getTime())) {
          continue
        }

        const record = {
          region: values[0].trim(),
          date: parsedDate.toISOString().split("T")[0],
          frequency: values[2].trim(),
          estimated_unemployment_rate: Number.parseFloat(values[3]) || 0,
          estimated_employed: Number.parseFloat(values[4]) || 0,
          estimated_labour_participation_rate: Number.parseFloat(values[5]) || 0,
          area: values[6]?.trim() || "Unknown",
        }
        
        data.push(record)
      }
    }
    return data
  }

  const uploadData = async (file: File) => {
    try {
      setUploadStatus({
        status: "parsing",
        message: "Parsing CSV file...",
        progress: 10,
      })

      const text = await file.text()
      const data = parseCSV(text)

      setUploadStatus({
        status: "uploading",
        message: `Uploading ${data.length} records...`,
        progress: 30,
        totalRows: data.length,
        uploadedRows: 0,
      })

      const supabase = createClient()
      const batchSize = 100
      let uploaded = 0

      for (let i = 0; i < data.length; i += batchSize) {
        const batch = data.slice(i, i + batchSize)
        const { error } = await supabase
          .from("unemployment_data")
          .upsert(batch, { onConflict: "region,date,area" })

        if (error) {
          throw error
        }

        uploaded += batch.length
        const progress = 30 + (uploaded / data.length) * 60

        setUploadStatus({
          status: "uploading",
          message: `Uploading ${uploaded} of ${data.length} records...`,
          progress,
          totalRows: data.length,
          uploadedRows: uploaded,
        })
      }

      setUploadStatus({
        status: "success",
        message: `Successfully uploaded ${data.length} records!`,
        progress: 100,
        totalRows: data.length,
        uploadedRows: data.length,
      })
    } catch (error) {
      setUploadStatus({
        status: "error",
        message: error instanceof Error ? error.message : "An error occurred during upload",
        progress: 0,
      })
    }
  }

  const loadSampleData = async () => {
    try {
      setUploadStatus({
        status: "parsing",
        message: "Loading sample data...",
        progress: 10,
      })

      const response = await fetch("/data/unemployment-india.csv")
      const text = await response.text()
      const data = parseCSV(text)

      setUploadStatus({
        status: "uploading",
        message: `Uploading ${data.length} records...`,
        progress: 30,
        totalRows: data.length,
        uploadedRows: 0,
      })

      const supabase = createClient()
      const batchSize = 100
      let uploaded = 0

      for (let i = 0; i < data.length; i += batchSize) {
        const batch = data.slice(i, i + batchSize)
        const { error } = await supabase
          .from("unemployment_data")
          .upsert(batch, { onConflict: "region,date,area" })

        if (error) {
          throw error
        }

        uploaded += batch.length
        const progress = 30 + (uploaded / data.length) * 60

        setUploadStatus({
          status: "uploading",
          message: `Uploading ${uploaded} of ${data.length} records...`,
          progress,
          totalRows: data.length,
          uploadedRows: uploaded,
        })
      }

      setUploadStatus({
        status: "success",
        message: `Successfully uploaded ${data.length} sample records!`,
        progress: 100,
        totalRows: data.length,
        uploadedRows: data.length,
      })
    } catch (error) {
      setUploadStatus({
        status: "error",
        message: error instanceof Error ? error.message : "An error occurred loading sample data",
        progress: 0,
      })
    }
  }

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file && file.name.endsWith(".csv")) {
      uploadData(file)
    } else {
      setUploadStatus({
        status: "error",
        message: "Please upload a valid CSV file",
        progress: 0,
      })
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadData(file)
    }
  }

  const resetUpload = () => {
    setUploadStatus({
      status: "idle",
      message: "Drag and drop a CSV file or click to browse",
      progress: 0,
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-foreground to-foreground/70 bg-clip-text text-transparent">Upload Data</h1>
          <p className="mt-2 text-muted-foreground">
            Import unemployment data from CSV files into the database
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Upload Area */}
          <Card className="border-2 border-primary/10 bg-gradient-to-br from-card via-card to-primary/5 overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <CloudUpload className="h-4 w-4 text-white" />
                </div>
                Upload CSV File
              </CardTitle>
              <CardDescription>
                Upload a CSV file containing unemployment data with columns: Region, Date, Frequency, 
                Estimated Unemployment Rate, Estimated Employed, Labour Participation Rate, Area
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-300 ${
                  isDragging
                    ? "border-primary bg-gradient-to-br from-primary/10 to-accent/10 scale-[1.02]"
                    : "border-border/50 hover:border-primary/50 hover:bg-gradient-to-br hover:from-primary/5 hover:to-accent/5"
                }`}
              >
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="absolute inset-0 cursor-pointer opacity-0"
                  disabled={uploadStatus.status === "parsing" || uploadStatus.status === "uploading"}
                />
                
                {uploadStatus.status === "idle" && (
                  <>
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20">
                      <FileSpreadsheet className="h-8 w-8 text-primary" />
                    </div>
                    <p className="mb-2 text-sm font-semibold text-foreground">{uploadStatus.message}</p>
                    <p className="text-xs text-muted-foreground">Supports CSV files up to 10MB</p>
                  </>
                )}

                {(uploadStatus.status === "parsing" || uploadStatus.status === "uploading") && (
                  <div className="w-full max-w-xs space-y-4 px-4">
                    <div className="flex items-center justify-center">
                      <div className="relative">
                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                        <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-accent animate-pulse" />
                      </div>
                    </div>
                    <p className="text-center text-sm font-semibold text-foreground">{uploadStatus.message}</p>
                    <div className="relative">
                      <Progress value={uploadStatus.progress} className="h-3 bg-muted" />
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary via-accent to-chart-3 opacity-30" style={{ width: `${uploadStatus.progress}%` }} />
                    </div>
                    {uploadStatus.totalRows && (
                      <p className="text-center text-xs text-muted-foreground">
                        <span className="font-semibold text-primary">{uploadStatus.uploadedRows}</span> / <span className="font-semibold text-primary">{uploadStatus.totalRows}</span> rows
                      </p>
                    )}
                  </div>
                )}

                {uploadStatus.status === "success" && (
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent/20 to-chart-3/20">
                      <CheckCircle2 className="h-8 w-8 text-accent" />
                    </div>
                    <p className="mb-2 text-sm font-semibold text-foreground">{uploadStatus.message}</p>
                    <Button onClick={resetUpload} variant="outline" size="sm" className="mt-4 bg-transparent border-2 border-primary/30 hover:bg-primary/10">
                      Upload Another File
                    </Button>
                  </div>
                )}

                {uploadStatus.status === "error" && (
                  <div className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-destructive/20 to-chart-4/20">
                      <AlertCircle className="h-8 w-8 text-destructive" />
                    </div>
                    <p className="mb-2 text-sm font-semibold text-destructive">{uploadStatus.message}</p>
                    <Button onClick={resetUpload} variant="outline" size="sm" className="mt-4 bg-transparent border-2 border-destructive/30 hover:bg-destructive/10">
                      Try Again
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Sample Data */}
          <Card className="border-2 border-accent/10 bg-gradient-to-br from-card via-card to-accent/5 overflow-hidden">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-accent/5 to-transparent">
              <CardTitle className="flex items-center gap-2 text-foreground">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent to-chart-3 flex items-center justify-center">
                  <Database className="h-4 w-4 text-white" />
                </div>
                Load Sample Data
              </CardTitle>
              <CardDescription>
                Load the pre-packaged unemployment dataset from India (2019-2020) containing data 
                from all states and union territories.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 p-5 border border-border/50">
                  <h4 className="mb-3 font-semibold text-foreground flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-accent" />
                    Dataset Information
                  </h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      <span><strong className="text-foreground">770+</strong> data points across 36 regions</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                      <span>Urban and rural area breakdown</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-chart-3" />
                      <span>Monthly frequency data</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-chart-5" />
                      <span>Period: 2019-2020</span>
                    </li>
                  </ul>
                </div>
                <Button 
                  onClick={loadSampleData} 
                  className="w-full bg-gradient-to-r from-accent to-chart-3 hover:opacity-90 text-white border-0 shadow-lg shadow-accent/30"
                  disabled={uploadStatus.status === "parsing" || uploadStatus.status === "uploading"}
                >
                  {uploadStatus.status === "uploading" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <Database className="mr-2 h-4 w-4" />
                      Load Sample Dataset
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* CSV Format Guide */}
        <Card className="mt-6 border-2 border-chart-5/10 bg-gradient-to-br from-card via-card to-chart-5/5 overflow-hidden">
          <CardHeader className="border-b border-border/50 bg-gradient-to-r from-chart-5/5 to-transparent">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-chart-5 to-primary flex items-center justify-center">
                <FileText className="h-4 w-4 text-white" />
              </div>
              CSV Format Guide
            </CardTitle>
            <CardDescription>
              Your CSV file should follow this format for successful import
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="overflow-x-auto rounded-xl border border-border/50">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gradient-to-r from-muted/50 to-muted/30">
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Column</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Description</th>
                    <th className="px-4 py-3 text-left font-semibold text-foreground">Example</th>
                  </tr>
                </thead>
                <tbody className="text-muted-foreground">
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Region</td>
                    <td className="px-4 py-3">State or region name</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-primary/10 px-2 py-1 text-xs text-primary">Maharashtra</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-accent/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Date</td>
                    <td className="px-4 py-3">Date in DD-MM-YYYY format</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-accent/10 px-2 py-1 text-xs text-accent">31-01-2020</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-chart-3/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Frequency</td>
                    <td className="px-4 py-3">Data collection frequency</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-chart-3/10 px-2 py-1 text-xs text-chart-3">Monthly</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-chart-4/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Unemployment Rate</td>
                    <td className="px-4 py-3">Percentage value</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-chart-4/10 px-2 py-1 text-xs text-chart-4">5.27</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-chart-5/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Estimated Employed</td>
                    <td className="px-4 py-3">Number of employed individuals</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-chart-5/10 px-2 py-1 text-xs text-chart-5">12500000</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Labour Participation</td>
                    <td className="px-4 py-3">Percentage value</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-primary/10 px-2 py-1 text-xs text-primary">42.35</code></td>
                  </tr>
                  <tr className="border-t border-border/50 hover:bg-gradient-to-r hover:from-accent/5 hover:to-transparent transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground">Area</td>
                    <td className="px-4 py-3">Urban or Rural</td>
                    <td className="px-4 py-3"><code className="rounded-md bg-accent/10 px-2 py-1 text-xs text-accent">Urban</code></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
