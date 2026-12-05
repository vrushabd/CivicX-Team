"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NotificationSystem } from "@/components/notifications/notification-system"
import { BeforeAfterSlider, formatResolutionTime } from "@/components/before-after-slider"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { AlertCircle, CheckCircle, Clock, MapPin, Eye, LogOut, BarChart3, Filter, Leaf, Camera, Upload, Trash2, Map as MapIcon, Search, Plus, Download, ExternalLink, Copy, Check, Mail, Calendar, ThumbsUp, ArrowUpDown } from "lucide-react"
import { uploadImage, updateReport, getReports, createNotification, deleteReport, getLocationReferences, addLocationReference, getReportConfirmations } from "@/lib/data-service"
import { authService } from "@/lib/auth-service"
import { ThemeToggle } from "@/components/theme-toggle"
import LocationAutocomplete from "@/components/map/LocationAutocomplete"
import nextDynamic from "next/dynamic"
// import { getImageForLocation, LOCATION_IMAGES } from "@/lib/location-images" // Replaced by dynamic DB fetch

const AdminMap = nextDynamic(() => import("@/components/map/AdminMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#EDE9E0] animate-pulse rounded-lg flex items-center justify-center text-[#57605A] text-sm">Loading Map...</div>
})

export default function AdminDashboard() {
  const [userEmail, setUserEmail] = useState("")
  const [reports, setReports] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [filterStatus, setFilterStatus] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState("newest")
  const [confirmations, setConfirmations] = useState({})
  const [copiedId, setCopiedId] = useState(null)
  const [completionImage, setCompletionImage] = useState(null)
  const [completionImagePreview, setCompletionImagePreview] = useState(null)
  const [completionNotes, setCompletionNotes] = useState("")
  const [isSubmittingCompletion, setIsSubmittingCompletion] = useState(false)
  const [isLoadingReports, setIsLoadingReports] = useState(true)
  const [locationRefs, setLocationRefs] = useState([])

  // Add Location State
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false)
  const [newLocKey, setNewLocKey] = useState("")
  const [newLocFile, setNewLocFile] = useState(null)
  const [isUploadingLoc, setIsUploadingLoc] = useState(false)
  const [isManageOpen, setIsManageOpen] = useState(false)

  // Map state
  const [mapLocation, setMapLocation] = useState("")
  const [mapCoords, setMapCoords] = useState(null)
  const [selectedMapReport, setSelectedMapReport] = useState(null)
  const fileInputRef = useRef(null)
  const router = useRouter()

  useEffect(() => {
    if (typeof window === "undefined") return // Correct server-side check

    const role = localStorage.getItem("userRole")
    const email = localStorage.getItem("userEmail")

    console.log("Admin Dashboard Auth Check:", { role, email })

    if (!role || role !== "admin") {
      console.warn("Unauthorized access or session lost. Redirecting to home.", { role })
      router.push("/")
      return
    }

    setUserEmail(email)

    // Load all reports from Firebase
    const loadReports = async () => {
      try {
        setIsLoadingReports(true)
        const allReports = await getReports()
        setReports(allReports)
      } catch (error) {
        console.error("Error loading reports:", error)
      } finally {
        setIsLoadingReports(false)
      }
    }

    const loadLocationRefs = async () => {
      try {
        const refs = await getLocationReferences()
        setLocationRefs(refs)
      } catch (error) {
        console.error("Error loading location refs:", error)
      }
    }

    loadReports()
    loadLocationRefs()
    setConfirmations(getReportConfirmations())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount - router dependency causes infinite re-renders

  const handleLogout = async () => {
    try {
      await authService.signOut()
    } catch {
      // ignore signOut errors
    }
    localStorage.removeItem("userRole")
    localStorage.removeItem("userEmail")
    localStorage.removeItem("userName")
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const handleApproveReport = async (reportId) => {
    try {
      await updateReport(reportId, { status: "approved" })
      const updatedReports = reports.map((report) =>
        report.id === reportId ? { ...report, status: "approved" } : report,
      )
      setReports(updatedReports)

      // Notify the user
      const report = reports.find((r) => r.id === reportId)
      if (report) {
        await createNotification({
          recipientEmail: report.userEmail,
          title: "Report Approved",
          message: `Your report "${report.title}" has been approved and is now in progress.`,
          type: "success",
        })
      }
    } catch (error) {
      console.error("Error approving report:", error)
      alert("Failed to approve report. Please try again.")
    }
  }

  const handleRejectReport = async (reportId) => {
    try {
      await updateReport(reportId, { status: "rejected" })
      const updatedReports = reports.map((report) =>
        report.id === reportId ? { ...report, status: "rejected" } : report,
      )
      setReports(updatedReports)

      // Notify the user
      const report = reports.find((r) => r.id === reportId)
      if (report) {
        await createNotification({
          recipientEmail: report.userEmail,
          title: "Report Rejected",
          message: `Your report "${report.title}" has been rejected.`,
          type: "error",
        })
      }
    } catch (error) {
      console.error("Error rejecting report:", error)
      alert("Failed to reject report. Please try again.")
    }
  }

  const handleDeleteReport = async (reportId) => {
    if (!confirm("Are you sure you want to delete this report? This action cannot be undone.")) return

    try {
      await deleteReport(reportId)
      const updatedReports = reports.filter((report) => report.id !== reportId)
      setReports(updatedReports)
      setSelectedReport(null) // Close dialog if open
      alert("Report deleted successfully")
    } catch (error) {
      console.error("Error deleting report:", error)
      alert("Failed to delete report. Please try again.")
    }
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    // Store the actual file for upload
    setCompletionImage(file)

    // Create preview URL for display
    const previewUrl = URL.createObjectURL(file)
    setCompletionImagePreview(previewUrl)
  }

  const handleCompleteReport = async (reportId) => {
    if (!completionImage) {
      alert("Please upload a completion photo")
      return
    }

    setIsSubmittingCompletion(true)

    try {
      let imageUrl = null
      if (completionImage) {
        imageUrl = await uploadImage(completionImage, `completion/${selectedReport.id}`)
      }

      const updates = {
        status: "resolved",
        completedBy: "Admin",
        completedAt: new Date().toISOString(),
        completionImage: imageUrl,
        completionNotes: completionNotes
      }

      await updateReport(selectedReport.id, updates)

      // Notify user
      await createNotification({
        type: "status_update",
        title: "Report Resolved",
        message: `Your report regarding "${selectedReport.title}" has been resolved.`,
        recipientEmail: selectedReport.userEmail,
        recipientRole: "user",
        reportId: selectedReport.id
      })

      // Update local state
      setReports(reports.map(r => r.id === selectedReport.id ? { ...r, ...updates } : r))
      setSelectedReport(null)

      // Reset form
      setCompletionImage(null)
      setCompletionImagePreview(null)
      setCompletionNotes("")
      alert("Report resolved successfully!")
    } catch (error) {
      console.error("Error resolving report:", error)
      alert(`Failed to resolve report: ${error.message || "Unknown error"}`)
    } finally {
      setIsSubmittingCompletion(false)
    }
  }

  const handleLocationSubmit = async () => {
    if (!newLocKey || !newLocFile) {
      alert("Please provide both a location name and an image/video.")
      return
    }

    setIsUploadingLoc(true)
    try {
      // Upload file
      const path = `locations/${Date.now()}_${newLocFile.name}`
      const publicUrl = await uploadImage(newLocFile, path, "admin@civicx.com") // Use admin email or current user

      const isVideo = publicUrl.toLowerCase().endsWith('.mp4')

      await addLocationReference({
        key: newLocKey.toLowerCase().trim(),
        imageUrl: isVideo ? null : publicUrl,
        videoUrl: isVideo ? publicUrl : null
      })

      alert("Location added successfully!")
      setIsAddLocationOpen(false)
      setNewLocKey("")
      setNewLocFile(null)

      // Refresh list
      const refs = await getLocationReferences()
      setLocationRefs(refs)

    } catch (error) {
      console.error("Error adding location:", error)
      alert("Failed to add location. See console for details.")
    } finally {
      setIsUploadingLoc(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
      case "approved":
        return "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]"
      case "in-progress":
        return "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]"
      case "completed":
        return "bg-[#E5EFE8] text-[#14492D] border-[#C6DFCF]"
      case "rejected":
        return "bg-[#FEE2E2] text-[#991B1B] border-[#FECACA]"
      default:
        return "bg-[#EDE9E0] text-[#57605A] border-[#D8D2C5]"
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />
      case "pending":
        return <Clock className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const filteredReports = reports.filter((report) => {
    const statusMatch = filterStatus === "all" || report.status === filterStatus

    // Filter by map search location if active
    let locationMatch = true
    if (mapLocation && mapLocation.trim().length > 0) {
      locationMatch = report.location && report.location.toLowerCase().includes(mapLocation.toLowerCase())
    }

    // Filter by text search query (title, location, or reporter email)
    let textMatch = true
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase()
      textMatch =
        (report.title && report.title.toLowerCase().includes(q)) ||
        (report.location && report.location.toLowerCase().includes(q)) ||
        (report.userEmail && report.userEmail.toLowerCase().includes(q))
    }

    return statusMatch && locationMatch && textMatch
  }).sort((a, b) => {
    if (sortBy === "confirmations") {
      const aCount = confirmations[a.id]?.count ?? a.upvotes ?? 0
      const bCount = confirmations[b.id]?.count ?? b.upvotes ?? 0
      return bCount - aCount
    }
    return new Date(b.createdAt) - new Date(a.createdAt)
  })

  const stats = {
    total: reports.length,
    pending: reports.filter((r) => r.status === "pending").length,
    approved: reports.filter((r) => r.status === "approved").length,
    completed: reports.filter((r) => r.status === "completed").length,
    rejected: reports.filter((r) => r.status === "rejected").length,
  }

  const handleExportCsv = () => {
    const headers = ["ID", "Title", "Status", "Type", "Location", "Reporter", "Created At"]
    const rows = filteredReports.map((r) => [
      r.id,
      `"${(r.title || "").replace(/"/g, '""')}"`,
      r.status,
      r.type,
      `"${(r.location || "").replace(/"/g, '""')}"`,
      r.userEmail || "",
      r.createdAt || "",
    ])
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `civicx-reports-${filterStatus}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopyLocation = (id, text) => {
    navigator.clipboard?.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  return (
    <div className="min-h-screen bg-[#F2F5FA] text-[#141A16] overflow-x-hidden">
      <header className="sticky top-0 z-50 border-t-2 border-t-[#1E3A8A] border-b border-[#E2DDD3] bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white shadow-sm">
                <Leaf className="w-[18px] h-[18px]" />
              </div>
              <span className="text-base font-medium tracking-tight text-[#141A16] hidden sm:inline">PickUpNow</span>
            </div>
            <span className="text-[#D8D2C5] hidden sm:inline">/</span>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-semibold text-[#141A16] tracking-tight truncate">Admin Dashboard</h1>
              <p className="text-[#57605A] text-xs hidden md:block">Municipal Services Management</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            <NotificationSystem userEmail={userEmail} userRole="admin" />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="h-9 px-2.5 sm:px-3 gap-2 bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <Tabs defaultValue="reports" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-[#EDE9E0] border border-[#E2DDD3] p-1 rounded-lg">
            <TabsTrigger
              value="reports"
              className="rounded-md data-[state=active]:bg-white data-[state=active]:text-[#141A16] data-[state=active]:shadow-sm text-[#57605A] font-medium transition-all"
            >
              Reports Management
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="rounded-md data-[state=active]:bg-white data-[state=active]:text-[#141A16] data-[state=active]:shadow-sm text-[#57605A] font-medium transition-all"
            >
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="reports" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total", value: stats.total, icon: BarChart3, color: "text-[#141A16]", iconBg: "bg-[#EDE9E0]", cardBg: "bg-white border-[#E2DDD3]" },
                { label: "Pending", value: stats.pending, icon: Clock, color: "text-[#B45309]", iconBg: "bg-[#FEF3C7]", cardBg: "bg-[#FFFBEB] border-[#FDE68A]" },
                { label: "Approved", value: stats.approved, icon: CheckCircle, color: "text-[#1D4ED8]", iconBg: "bg-[#DBEAFE]", cardBg: "bg-[#EFF6FF] border-[#BFDBFE]" },
                { label: "Completed", value: stats.completed, icon: CheckCircle, color: "text-[#1A5E3B]", iconBg: "bg-[#D1FAE5]", cardBg: "bg-[#ECFDF5] border-[#A7F3D0]" }
              ].map((stat) => (
                <Card key={stat.label} className={`${stat.cardBg} shadow-[0_1px_3px_rgba(20,26,22,0.04)] rounded-xl`}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`p-1.5 rounded-md ${stat.iconBg} ${stat.color}`}>
                        <stat.icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm text-[#57605A] font-medium">{stat.label}</span>
                    </div>
                    <p className={`text-3xl font-semibold tracking-tight tabular-nums ${stat.color}`}>{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Map Search Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-auto lg:h-[680px] mb-8">
              <div className="lg:col-span-2 flex flex-col gap-4 lg:h-full">
                <Card className="bg-white border-[#E2DDD3] flex-shrink-0 rounded-xl">
                  <CardContent className="p-3 sm:p-3.5 flex gap-2 sm:gap-3 items-center">
                    <div className="flex-1">
                      <LocationAutocomplete
                        value={mapLocation}
                        onChange={(val) => setMapLocation(val)}
                        onSelect={({ location, lat, lng }) => {
                          setMapLocation(location)
                          setMapCoords({ lat, lng })

                          const matchingReport = reports.find(r =>
                            (r.coords && Math.abs(r.coords.lat - lat) < 0.001 && Math.abs(r.coords.lng - lng) < 0.001) ||
                            r.location.toLowerCase().includes(location.split(',')[0].toLowerCase())
                          )

                          if (matchingReport) {
                            setSelectedMapReport(matchingReport)
                          } else {
                            let bestMatch = null;
                            let maxLen = 0;
                            const normalizedSearch = location.toLowerCase();

                            locationRefs.forEach(ref => {
                              const key = ref.key.toLowerCase();
                              if (normalizedSearch.includes(key) || key.includes(normalizedSearch)) {
                                if (key.length > maxLen) {
                                  bestMatch = ref;
                                  maxLen = key.length;
                                }
                              }
                            });

                            if (bestMatch) {
                              setSelectedMapReport({
                                id: 'mock-' + bestMatch.id,
                                title: "Historical Data / Reference",
                                location: location,
                                description: "This is a reference image/video for this location from our database.",
                                status: "reference",
                                type: "Reference",
                                userEmail: "system@civicx.com",
                                createdAt: new Date().toISOString(),
                                image: bestMatch.image,
                                video: bestMatch.video
                              })
                            } else {
                              setSelectedMapReport(null)
                            }
                          }
                        }}
                        placeholder="Search location to find reports..."
                      />
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setMapLocation("")
                        setMapCoords(null)
                        setSelectedMapReport(null)
                      }}
                      className="border-[#D8D2C5] bg-white text-[#141A16] hover:bg-[#EDE9E0]"
                    >
                      Clear
                    </Button>
                  </CardContent>
                </Card>

                <Card className="bg-white border-[#E2DDD3] h-[320px] sm:h-[400px] lg:h-auto lg:flex-grow overflow-hidden rounded-xl py-0 gap-0">
                  <CardContent className="p-0 h-full">
                    <AdminMap
                      reports={reports}
                      selectedLocationCoords={mapCoords}
                      onMarkerClick={(report) => {
                        setSelectedMapReport(report)
                      }}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Selected Report Preview */}
              <div className="h-full overflow-y-auto">
                <Card className="bg-white border-[#E2DDD3] h-full flex flex-col rounded-xl overflow-hidden py-0 gap-0">
                  <CardHeader className="border-b border-[#E2DDD3] bg-[#FAF9F6] px-5 py-4">
                    <CardTitle className="text-base font-semibold text-[#141A16] flex items-center gap-2">
                      <MapIcon className="w-4 h-4 text-[#1A5E3B]" />
                      {selectedMapReport ? "Selected Report" : "Live Incident Map"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow overflow-y-auto p-5">
                    {selectedMapReport ? (
                      <div className="space-y-4">
                        <div className="aspect-video bg-[#EDE9E0] rounded-lg overflow-hidden flex items-center justify-center border border-[#E2DDD3]">
                          {selectedMapReport.video ? (
                            <video
                              src={selectedMapReport.video}
                              controls
                              className="w-full h-full object-contain bg-black"
                            />
                          ) : selectedMapReport.image ? (
                            <img
                              src={selectedMapReport.image}
                              alt="Report"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div className="text-[#57605A] text-sm">No media</div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-[#141A16]">{selectedMapReport.title}</h3>
                          <div className="flex items-start gap-1.5 text-[#57605A] text-sm mt-1">
                            <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#1A5E3B]" />
                            <span className="line-clamp-2">{selectedMapReport.location}</span>
                          </div>
                        </div>
                        <Button
                          className="w-full bg-[#1A5E3B] hover:bg-[#14492D] text-white"
                          onClick={() => {
                            setSelectedReport(selectedMapReport)
                            setIsManageOpen(true)
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Manage Report
                        </Button>
                      </div>
                    ) : (
                      <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-[#57605A] p-4 text-center">
                        <div className="w-11 h-11 rounded-full bg-[#EDE9E0] flex items-center justify-center mb-3">
                          <Search className="w-5 h-5 opacity-70" />
                        </div>
                        <p className="text-sm font-medium text-[#141A16]">No pin selected</p>
                        <p className="text-xs mt-1 max-w-[200px]">Search an area or click a map pin to inspect details.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between bg-white border border-[#E2DDD3] p-3.5 rounded-xl shadow-[0_1px_3px_rgba(20,26,22,0.04)]">
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { key: "all", label: "All", count: stats.total, active: "bg-[#141A16] text-white border-[#141A16]", idle: "bg-[#FAF9F6] text-[#57605A] border-[#E2DDD3] hover:bg-[#EDE9E0]" },
                  { key: "pending", label: "Pending", count: stats.pending, active: "bg-[#D97706] text-white border-[#D97706]", idle: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] hover:bg-[#FEF3C7]" },
                  { key: "approved", label: "Approved", count: stats.approved, active: "bg-[#2563EB] text-white border-[#2563EB]", idle: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] hover:bg-[#DBEAFE]" },
                  { key: "completed", label: "Completed", count: stats.completed, active: "bg-[#1A5E3B] text-white border-[#1A5E3B]", idle: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:bg-[#D1FAE5]" },
                  { key: "rejected", label: "Rejected", count: stats.rejected, active: "bg-[#DC2626] text-white border-[#DC2626]", idle: "bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] hover:bg-[#FEE2E2]" },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setFilterStatus(pill.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                      filterStatus === pill.key ? pill.active : pill.idle
                    }`}
                  >
                    <span>{pill.label}</span>
                    <span className="tabular-nums opacity-85">({pill.count})</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                  <Search className="w-4 h-4 text-[#57605A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title, area, or email..."
                    className="pl-9 h-9 bg-[#FAF9F6] border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] text-sm"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSortBy((s) => (s === "newest" ? "confirmations" : "newest"))}
                  className="h-9 gap-1.5 bg-[#FFFBEB] border-[#FDE68A] text-[#92400E] hover:bg-[#FEF3C7] shrink-0"
                  title="Toggle sort order"
                >
                  <ArrowUpDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{sortBy === "confirmations" ? "Most Confirmed" : "Newest"}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleExportCsv}
                  className="h-9 gap-1.5 bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF] hover:bg-[#DBEAFE] shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export CSV</span>
                </Button>
              </div>
            </div>

            <div className="grid gap-4">
              {filteredReports.map((report) => {
                const topStripe =
                  report.status === "completed"
                    ? "border-t-4 border-t-[#1A5E3B]"
                    : report.status === "approved"
                    ? "border-t-4 border-t-[#2563EB]"
                    : report.status === "pending"
                    ? "border-t-4 border-t-[#D97706]"
                    : report.status === "rejected"
                    ? "border-t-4 border-t-[#DC2626]"
                    : "border-t-4 border-t-[#9CA3AF]"
                return (
                <Card key={report.id} className={`overflow-hidden bg-white border-[#E2DDD3] ${topStripe} hover:border-[#1A5E3B]/40 shadow-[0_1px_3px_rgba(20,26,22,0.04)] hover:shadow-[0_4px_14px_rgba(20,26,22,0.06)] transition-all rounded-xl`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3 w-full min-w-0">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg font-semibold text-[#141A16] break-words">{report.title}</CardTitle>
                        <CardDescription className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[#57605A] text-sm min-w-0">
                          <span className="flex items-start gap-1 min-w-0">
                            <MapPin className="w-3.5 h-3.5 text-[#1A5E3B] shrink-0 mt-0.5" />
                            <span className="break-words">{report.location}</span>
                          </span>
                          <span className="capitalize shrink-0">{report.type} Issue</span>
                          <span className="break-all">by {report.userEmail}</span>
                        </CardDescription>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {(confirmations[report.id]?.count ?? report.upvotes ?? 0) > 0 && (
                          <Badge className="gap-1 border bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] font-medium">
                            <ThumbsUp className="w-3 h-3" />
                            {confirmations[report.id]?.count ?? report.upvotes}
                          </Badge>
                        )}
                        <Badge className={`gap-1 border font-medium ${getStatusColor(report.status)}`}>
                          {getStatusIcon(report.status)}
                          {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {report.description && report.description !== "No description provided" && report.description.trim() !== "" && (
                      <p className="text-[#141A16]/85 text-sm mb-4 leading-relaxed">{report.description}</p>
                    )}

                    {report.aiValidation && (
                      <div className="mb-4 p-3.5 bg-[#FAF9F6] rounded-lg border border-[#E2DDD3]">
                        <div className="flex items-center gap-2 mb-1">
                          <div
                            className={`w-2 h-2 rounded-full ${report.aiValidation.isValid ? "bg-[#1A5E3B]" : "bg-[#B91C1C]"
                              }`}
                          ></div>
                          <span className="text-sm font-medium text-[#141A16] tabular-nums">
                            AI Validation: {report.aiValidation.isValid ? "Valid" : "Invalid"} (
                            {report.aiValidation.confidence}% confidence)
                          </span>
                        </div>
                        <p className="text-sm text-[#57605A]">{report.aiValidation.message}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="flex flex-wrap gap-2">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5 bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#EDE9E0]"
                            onClick={() => {
                              setSelectedReport(report)
                              setIsManageOpen(true)
                            }}
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>

                          {report.status === "pending" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => handleApproveReport(report.id)}
                                className="bg-[#1A5E3B] hover:bg-[#14492D] text-white"
                              >
                                Approve
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => handleRejectReport(report.id)}>
                                Reject
                              </Button>
                            </>
                          )}

                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteReport(report.id)}
                            className="text-[#57605A] hover:text-[#991B1B] hover:bg-[#FEF2F2]"
                            title="Delete Report"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>

                        {report.status === "approved" && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" className="gap-1.5 bg-[#1A5E3B] hover:bg-[#14492D] text-white">
                                <CheckCircle className="w-4 h-4" />
                                Mark Complete
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-white border-[#E2DDD3] text-[#141A16]">
                              <DialogHeader>
                                <DialogTitle className="font-display text-xl font-medium text-[#141A16]">Complete Task</DialogTitle>
                                <DialogDescription className="text-[#57605A]">
                                  Upload a photo showing the completed work and add any notes.
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label className="text-[#141A16]">Completion Photo *</Label>
                                  <div className="border-2 border-dashed border-[#D8D2C5] rounded-lg p-6 text-center bg-[#FAF9F6]">
                                    {completionImagePreview ? (
                                      <div className="space-y-4">
                                        <img
                                          src={completionImagePreview}
                                          alt="Completion proof"
                                          className="max-w-full h-48 object-cover rounded-lg mx-auto border border-[#E2DDD3]"
                                        />
                                        <Button
                                          type="button"
                                          variant="outline"
                                          onClick={() => fileInputRef.current?.click()}
                                          className="bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#EDE9E0]"
                                        >
                                          Change Photo
                                        </Button>
                                      </div>
                                    ) : (
                                      <div className="space-y-4">
                                        <Camera className="w-10 h-10 text-[#57605A] mx-auto" />
                                        <div>
                                          <p className="text-[#57605A] text-sm mb-2">
                                            Upload a photo showing the completed work
                                          </p>
                                          <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="gap-2 bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#EDE9E0]"
                                          >
                                            <Upload className="w-4 h-4" />
                                            Choose Photo
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                    <input
                                      ref={fileInputRef}
                                      type="file"
                                      accept="image/*"
                                      onChange={handleImageUpload}
                                      className="hidden"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="notes" className="text-[#141A16]">
                                    Completion Notes
                                  </Label>
                                  <Textarea
                                    id="notes"
                                    placeholder="Add any notes about the work completed..."
                                    value={completionNotes}
                                    onChange={(e) => setCompletionNotes(e.target.value)}
                                    rows={3}
                                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C]"
                                  />
                                </div>

                                <Button
                                  onClick={() => handleCompleteReport(report.id)}
                                  className="w-full bg-[#1A5E3B] hover:bg-[#14492D] text-white"
                                  disabled={!completionImage || isSubmittingCompletion}
                                >
                                  {isSubmittingCompletion ? "Submitting..." : "Submit Completion"}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>

                      <div className="text-xs text-[#57605A] tabular-nums">
                        {report.completedAt && <span>Completed: {new Date(report.completedAt).toLocaleString()}</span>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-white border-[#E2DDD3] rounded-xl md:col-span-2 overflow-hidden">
                <CardHeader className="border-b border-[#E2DDD3] bg-[#EFF6FF]/60 pb-4">
                  <CardTitle className="text-base font-semibold text-[#1E3A8A]">Report Status Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="pt-5 space-y-4">
                  {[
                    { label: "Pending Review", count: stats.pending, bar: "bg-[#D97706]", track: "bg-[#FEF3C7]", text: "text-[#B45309]" },
                    { label: "Approved / Active", count: stats.approved, bar: "bg-[#2563EB]", track: "bg-[#DBEAFE]", text: "text-[#1D4ED8]" },
                    { label: "Completed", count: stats.completed, bar: "bg-[#1A5E3B]", track: "bg-[#D1FAE5]", text: "text-[#1A5E3B]" },
                    { label: "Rejected", count: stats.rejected, bar: "bg-[#DC2626]", track: "bg-[#FEE2E2]", text: "text-[#991B1B]" },
                  ].map((item) => {
                    const pct = stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0
                    return (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium text-[#141A16]">{item.label}</span>
                          <span className={`font-semibold tabular-nums ${item.text}`}>
                            {item.count} <span className="text-[#57605A] font-normal">({pct}%)</span>
                          </span>
                        </div>
                        <div className={`w-full h-2.5 rounded-full overflow-hidden ${item.track}`}>
                          <div className={`h-full rounded-full transition-all duration-500 ${item.bar}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </CardContent>
              </Card>

              <div className="space-y-4">
                <Card className="bg-[#ECFDF5] border-[#A7F3D0] rounded-xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-[#065F46]">Resolution Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-semibold text-[#1A5E3B] tabular-nums">
                      {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
                    </div>
                    <p className="text-[#065F46]/80 text-xs mt-1.5">
                      {stats.completed} of {stats.total} reports cleared
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-[#FFFBEB] border-[#FDE68A] rounded-xl">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-[#92400E]">Total Reports Logged</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-semibold text-[#B45309] tabular-nums">{stats.total}</div>
                    <p className="text-[#92400E]/80 text-xs mt-1.5">Across all neighborhoods</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Dialog open={isManageOpen} onOpenChange={setIsManageOpen}>
          <DialogContent className="w-[calc(100vw-1.5rem)] max-w-2xl bg-white border-[#E2DDD3] text-[#141A16] max-h-[90vh] overflow-y-auto p-0">
            <DialogHeader className="bg-[#1E3A8A] text-white px-6 py-5 rounded-t-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                <DialogTitle className="font-display text-2xl font-medium text-white break-words">
                  {selectedReport?.title}
                </DialogTitle>
                {selectedReport?.status && (
                  <Badge className={`gap-1 border font-medium shrink-0 ${getStatusColor(selectedReport.status)}`}>
                    {getStatusIcon(selectedReport.status)}
                    {selectedReport.status.charAt(0).toUpperCase() + selectedReport.status.slice(1)}
                  </Badge>
                )}
              </div>
              <DialogDescription className="text-[#BFDBFE] text-sm mt-1">
                Report Details, Location &amp; Verification Evidence
              </DialogDescription>
            </DialogHeader>
            {selectedReport && (
              <div className="p-6 space-y-5">
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#065F46] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Location
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyLocation(selectedReport.id, selectedReport.location || "")}
                        className="text-xs text-[#1A5E3B] hover:underline flex items-center gap-1 font-medium"
                      >
                        {copiedId === selectedReport.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedId === selectedReport.id ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <p className="text-[#141A16] break-words leading-snug">{selectedReport.location}</p>
                    {selectedReport.coords && (
                      <a
                        href={`https://www.google.com/maps?q=${selectedReport.coords.lat},${selectedReport.coords.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1A5E3B] hover:underline pt-0.5"
                      >
                        Open in Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-1.5">
                    <span className="text-xs font-semibold text-[#1E40AF] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" /> Submitted By
                    </span>
                    <p className="text-[#141A16] font-medium break-all">{selectedReport.userEmail}</p>
                    <p className="text-xs text-[#1E40AF]/80 flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      {new Date(selectedReport.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>

                {selectedReport.description && selectedReport.description !== "No description provided" && selectedReport.description.trim() !== "" && (
                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-sm">
                    <h4 className="font-semibold text-xs text-[#92400E] mb-1">Description</h4>
                    <p className="text-[#141A16] leading-relaxed break-words">{selectedReport.description}</p>
                  </div>
                )}

                {selectedReport.aiValidation && (
                  <div className={`p-3.5 rounded-xl border text-sm ${
                    selectedReport.aiValidation.isValid
                      ? "bg-[#ECFDF5] border-[#A7F3D0]"
                      : "bg-[#FEF2F2] border-[#FECACA]"
                  }`}>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-semibold text-[#141A16]">
                        AI Image Check: {selectedReport.aiValidation.isValid ? "Valid Issue" : "Flagged"}
                      </span>
                      <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full bg-white/80 text-[#141A16]">
                        {selectedReport.aiValidation.confidence}% confidence
                      </span>
                    </div>
                    <p className="text-[#57605A] text-xs">{selectedReport.aiValidation.message}</p>
                  </div>
                )}

                <div className="space-y-4 text-sm">
                  {selectedReport.image && (
                    <div>
                      <h4 className="font-semibold mb-2 text-[#141A16]">Photo Evidence</h4>
                      <img
                        src={selectedReport.image || "/placeholder.svg"}
                        alt="Report evidence"
                        className="w-full max-h-80 object-cover rounded-xl border border-[#E2DDD3]"
                      />
                    </div>
                  )}
                  {selectedReport.video && (
                    <div>
                      <h4 className="font-semibold mb-2 text-[#141A16]">Video Evidence</h4>
                      <video
                        src={selectedReport.video}
                        controls
                        className="w-full max-h-80 object-contain rounded-xl border border-[#E2DDD3] bg-black"
                      />
                    </div>
                  )}
                  {selectedReport.completionImage && (
                    <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-[#065F46] flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" /> Completion Photo
                        </h4>
                        {formatResolutionTime(selectedReport.createdAt, selectedReport.completedAt) && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white text-[#1A5E3B] border border-[#A7F3D0]">
                            {formatResolutionTime(selectedReport.createdAt, selectedReport.completedAt)}
                          </span>
                        )}
                      </div>
                      {selectedReport.image ? (
                        <BeforeAfterSlider
                          beforeSrc={selectedReport.image}
                          afterSrc={selectedReport.completionImage}
                        />
                      ) : (
                        <img
                          src={selectedReport.completionImage || "/placeholder.svg"}
                          alt="Completion proof"
                          className="w-full max-h-72 object-cover rounded-lg border border-[#A7F3D0]"
                        />
                      )}
                      {selectedReport.completionNotes && (
                        <p className="text-[#141A16] text-xs pt-1">{selectedReport.completionNotes}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[#E2DDD3] flex flex-col gap-2">
                  {/* Action Buttons inside Modal */}
                  {selectedReport.status === "pending" && (
                    <div className="grid grid-cols-2 gap-3 mb-1">
                      <Button
                        onClick={() => {
                          handleApproveReport(selectedReport.id)
                          setIsManageOpen(false)
                        }}
                        className="w-full bg-[#1A5E3B] hover:bg-[#14492D] text-white"
                      >
                        Approve Report
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          handleRejectReport(selectedReport.id)
                          setIsManageOpen(false)
                        }}
                        className="w-full"
                      >
                        Reject Report
                      </Button>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    onClick={() => {
                      handleDeleteReport(selectedReport.id)
                      setIsManageOpen(false)
                    }}
                    className="w-full gap-2 border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B]"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Report
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
