"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import nextDynamic from "next/dynamic"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { NotificationSystem } from "@/components/notifications/notification-system"
import { ComplaintModal } from "@/components/complaint-modal"
import { BeforeAfterSlider, formatResolutionTime } from "@/components/before-after-slider"
import { Plus, MapPin, Clock, CheckCircle, AlertCircle, LogOut, Leaf, Search, RefreshCw, Eye, ExternalLink, Copy, Check, Calendar, ThumbsUp, Map as MapIcon, Award } from "lucide-react"
import { getUserReports, getReports, confirmReport, getReportConfirmations } from "@/lib/data-service"

const CommunityMap = nextDynamic(() => import("@/components/map/AdminMap"), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-[#EDE9E0] animate-pulse rounded-xl flex items-center justify-center text-[#57605A] text-sm">Loading Community Map...</div>,
})

export default function UserDashboard() {
  const [userEmail, setUserEmail] = useState("")
  const [reports, setReports] = useState([])
  const [communityReports, setCommunityReports] = useState([])
  const [confirmations, setConfirmations] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedReport, setSelectedReport] = useState(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [copiedId, setCopiedId] = useState(null)
  const router = useRouter()

  const loadUserReports = async (emailToLoad) => {
    const targetEmail = emailToLoad || userEmail
    if (!targetEmail) return
    try {
      setIsLoading(true)
      const [userReports, allReports] = await Promise.all([
        getUserReports(targetEmail),
        getReports(),
      ])
      setReports(userReports)
      setCommunityReports(allReports || [])
      setConfirmations(getReportConfirmations())
    } catch (error) {
      console.error("Error loading user reports:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmCommunityIssue = async (report) => {
    const res = await confirmReport(report.id, userEmail, report.upvotes || 0)
    setConfirmations(getReportConfirmations())
    setCommunityReports((prev) =>
      prev.map((r) => (r.id === report.id ? { ...r, upvotes: res.count } : r))
    )
  }

  useEffect(() => {
    if (typeof window === "undefined") return

    const role = localStorage.getItem("userRole")
    const email = localStorage.getItem("userEmail")

    console.log("User Dashboard Auth Check:", { role, email })

    if (role !== "user") {
      console.warn("Invalid role for user dashboard, redirecting:", role)
      router.push("/")
      return
    }

    setUserEmail(email)
    loadUserReports(email)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount - router dependency causes infinite re-renders

  const handleLogout = () => {
    localStorage.removeItem("userRole")
    localStorage.removeItem("userEmail")
    router.push("/")
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
      case "approved":
        return "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]"
      case "assigned":
        return "bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]"
      case "in-progress":
        return "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]"
      case "completed":
        return "bg-[#E5EFE8] text-[#14492D] border-[#C6DFCF]"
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

  const handleCopyLocation = (id, text) => {
    navigator.clipboard?.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const filteredReports = reports.filter((report) => {
    const statusMatch = filterStatus === "all" || report.status === filterStatus
    let textMatch = true
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase()
      textMatch =
        (report.title && report.title.toLowerCase().includes(q)) ||
        (report.location && report.location.toLowerCase().includes(q))
    }
    return statusMatch && textMatch
  })

  return (
    <div className="min-h-screen bg-[#F2F7F4] text-[#141A16] overflow-x-hidden">
      <header className="sticky top-0 z-50 border-t-2 border-t-[#1A5E3B] border-b border-[#E2DDD3] bg-white/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white shadow-sm">
                <Leaf className="w-[18px] h-[18px]" />
              </div>
              <span className="text-base font-medium tracking-tight text-[#141A16] hidden sm:inline">PickUpNow</span>
            </Link>
            <span className="text-[#D8D2C5] hidden sm:inline">/</span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[#141A16] tracking-tight truncate">Citizen Dashboard</h1>
              <p className="text-[#57605A] text-xs hidden md:block truncate">{userEmail || 'User'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <NotificationSystem userEmail={userEmail} userRole="user" />
            <ComplaintModal userEmail={userEmail} />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2 bg-white border-[#D8D2C5] text-[#141A16] hover:bg-[#FEF2F2] hover:text-[#991B1B] hover:border-[#FECACA] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD3]">
          <div>
            <h2 className="font-display text-3xl font-medium text-[#141A16] tracking-tight">Your Reports</h2>
            <p className="text-[#57605A] text-sm mt-1">Track the status of your civic issue reports</p>
          </div>
          <Link href="/report/new" className="shrink-0">
            <Button className="w-full sm:w-auto gap-2 bg-[#1A5E3B] hover:bg-[#14492D] text-white h-10 px-5 rounded-lg font-medium shadow-sm transition-all hover:-translate-y-0.5">
              <Plus className="w-4 h-4" />
              New Report
            </Button>
          </Link>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white border border-[#E2DDD3] rounded-xl p-4">
            <div className="text-xs font-medium text-[#57605A]">Total Reports</div>
            <div className="text-2xl font-semibold text-[#141A16] mt-1 tabular-nums">{reports.length}</div>
          </div>
          <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4">
            <div className="text-xs font-medium text-[#92400E]">Pending Review</div>
            <div className="text-2xl font-semibold text-[#B45309] mt-1 tabular-nums">
              {reports.filter((r) => r.status === "pending").length}
            </div>
          </div>
          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl p-4">
            <div className="text-xs font-medium text-[#1E40AF]">Approved</div>
            <div className="text-2xl font-semibold text-[#1D4ED8] mt-1 tabular-nums">
              {reports.filter((r) => r.status === "approved").length}
            </div>
          </div>
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-4">
            <div className="text-xs font-medium text-[#065F46]">Completed</div>
            <div className="text-2xl font-semibold text-[#1A5E3B] mt-1 tabular-nums">
              {reports.filter((r) => r.status === "completed").length}
            </div>
          </div>
        </div>

        {/* Civic Impact & Achievement Badges */}
        {(() => {
          const confirmedCount = Object.values(confirmations).filter((c) => userEmail && c.users?.includes(userEmail)).length
          const completedCount = reports.filter((r) => r.status === "completed").length
          const badges = [
            { id: "first", label: "First Reporter", unlocked: reports.length >= 1, color: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]" },
            { id: "clean", label: "Clean Street", unlocked: completedCount >= 1, color: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE]" },
            { id: "helper", label: "Community Helper", unlocked: confirmedCount >= 1, color: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]" },
            { id: "watcher", label: "Active Watcher (3+)", unlocked: reports.length >= 3, color: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]" },
          ]
          return (
            <div className="bg-white border border-[#E2DDD3] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#141A16]">
                <Award className="w-4 h-4 text-[#D97706]" />
                <span>Civic Impact Badges</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {badges.map((b) => (
                  <span
                    key={b.id}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-opacity ${
                      b.unlocked ? b.color : "bg-[#FAF9F6] text-[#8A928C] border-[#E2DDD3] opacity-60"
                    }`}
                  >
                    {b.unlocked ? "★ " : "○ "}
                    {b.label}
                  </span>
                ))}
              </div>
            </div>
          )
        })()}

        {/* Tabs: My Reports vs Community Map */}
        <Tabs defaultValue="my-reports" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-[#E2ECE6] border border-[#C6DFCF] p-1 rounded-lg">
            <TabsTrigger
              value="my-reports"
              className="rounded-md data-[state=active]:bg-white data-[state=active]:text-[#141A16] data-[state=active]:shadow-sm text-[#57605A] font-medium"
            >
              My Reports ({reports.length})
            </TabsTrigger>
            <TabsTrigger
              value="community"
              className="rounded-md data-[state=active]:bg-white data-[state=active]:text-[#1A5E3B] data-[state=active]:shadow-sm text-[#57605A] font-medium flex items-center gap-1.5"
            >
              <MapIcon className="w-3.5 h-3.5" />
              Community Map ({communityReports.filter((r) => r.status !== "completed" && r.status !== "rejected").length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="my-reports" className="space-y-6">
        {/* Filter, Search & Refresh Bar */}
        {reports.length > 0 && (
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between bg-white border border-[#E2DDD3] p-3.5 rounded-xl shadow-[0_1px_3px_rgba(20,26,22,0.04)]">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { key: "all", label: "All", count: reports.length, active: "bg-[#141A16] text-white border-[#141A16]", idle: "bg-[#FAF9F6] text-[#57605A] border-[#E2DDD3] hover:bg-[#EDE9E0]" },
                { key: "pending", label: "Pending", count: reports.filter((r) => r.status === "pending").length, active: "bg-[#D97706] text-white border-[#D97706]", idle: "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] hover:bg-[#FEF3C7]" },
                { key: "approved", label: "Approved", count: reports.filter((r) => r.status === "approved").length, active: "bg-[#2563EB] text-white border-[#2563EB]", idle: "bg-[#EFF6FF] text-[#1E40AF] border-[#BFDBFE] hover:bg-[#DBEAFE]" },
                { key: "completed", label: "Completed", count: reports.filter((r) => r.status === "completed").length, active: "bg-[#1A5E3B] text-white border-[#1A5E3B]", idle: "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:bg-[#D1FAE5]" },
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
              <div className="relative flex-1 md:w-60">
                <Search className="w-4 h-4 text-[#57605A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title or location..."
                  className="pl-9 h-9 bg-[#FAF9F6] border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] text-sm"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => loadUserReports()}
                disabled={isLoading}
                className="h-9 gap-1.5 bg-[#ECFDF5] border-[#A7F3D0] text-[#1A5E3B] hover:bg-[#D1FAE5] shrink-0"
                title="Refresh reports"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
            </div>
          </div>
        )}

        {reports.length === 0 ? (
          <Card className="text-center py-16 bg-white border-[#E2DDD3] border-dashed rounded-xl">
            <CardContent>
              <div className="mx-auto w-14 h-14 bg-[#E5EFE8] rounded-full flex items-center justify-center mb-5">
                <MapPin className="w-6 h-6 text-[#1A5E3B]" />
              </div>
              <h3 className="text-lg font-semibold mb-1.5 text-[#141A16]">No reports yet</h3>
              <p className="text-[#57605A] text-sm mb-6 max-w-sm mx-auto">Start by reporting a civic issue in your area to help improve your community.</p>
              <Link href="/report/new">
                <Button className="bg-[#1A5E3B] hover:bg-[#14492D] text-white h-10 px-6 rounded-lg font-medium">
                  Create Your First Report
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : filteredReports.length === 0 ? (
          <Card className="text-center py-12 bg-white border-[#E2DDD3] rounded-xl">
            <CardContent>
              <p className="text-sm font-medium text-[#141A16]">No matching reports</p>
              <p className="text-xs text-[#57605A] mt-1">Try clearing your search or status filter.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setFilterStatus("all"); setSearchQuery(""); }}
                className="mt-4 border-[#D8D2C5] text-[#141A16]"
              >
                Reset Filters
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredReports.map((report, index) => {
              const stepIndex =
                report.status === "completed" ? 3 :
                report.status === "approved" || report.status === "assigned" || report.status === "in-progress" ? 2 : 1
              const topStripe =
                report.status === "completed"
                  ? "border-t-4 border-t-[#1A5E3B]"
                  : report.status === "approved"
                  ? "border-t-4 border-t-[#2563EB]"
                  : report.status === "pending"
                  ? "border-t-4 border-t-[#D97706]"
                  : "border-t-4 border-t-[#9CA3AF]"
              return (
              <Card
                key={report.id}
                style={{ animationDelay: `${Math.min(index, 6) * 55}ms` }}
                className={`animate-enter overflow-hidden bg-white border-[#E2DDD3] ${topStripe} hover:border-[#1A5E3B]/40 shadow-[0_1px_4px_rgba(20,26,22,0.04)] hover:shadow-[0_8px_24px_rgba(20,26,22,0.08)] hover:-translate-y-1 transition-all duration-200 flex flex-col rounded-xl group`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-3 w-full min-w-0">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg font-semibold text-[#141A16] break-words line-clamp-2">{report.title}</CardTitle>
                      <CardDescription className="flex items-start gap-1.5 mt-1.5 text-[#57605A] text-sm min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#1A5E3B] shrink-0 mt-0.5" />
                        <span className="break-words line-clamp-2">{report.location}</span>
                      </CardDescription>
                    </div>
                    <Badge className={`gap-1.5 px-2.5 py-1 border font-medium shrink-0 ${getStatusColor(report.status)}`}>
                      {getStatusIcon(report.status)}
                      {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  {report.description && report.description !== "No description provided" && report.description.trim() !== "" && (
                    <p className="text-[#141A16]/85 text-sm mb-5 leading-relaxed bg-[#FAF9F6] p-3.5 rounded-lg border border-[#E2DDD3] break-words line-clamp-3">{report.description}</p>
                  )}
                  {report.image && (
                    <div className="mb-5 mt-auto">
                      <p className="text-xs font-medium text-[#57605A] mb-2">Evidence Photo</p>
                      <div className="overflow-hidden rounded-lg border border-[#E2DDD3] bg-[#EDE9E0]/50 aspect-[16/10]">
                        <img
                          src={report.image || "/placeholder.svg"}
                          alt="Report evidence"
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                        />
                      </div>
                    </div>
                  )}
                  {report.video && (
                    <div className="mb-5 mt-auto">
                      <p className="text-xs font-medium text-[#57605A] mb-2">Evidence Video</p>
                      <div className="overflow-hidden rounded-lg border border-[#E2DDD3] bg-black">
                        <video
                          src={report.video}
                          controls
                          className="w-full h-auto object-contain max-h-72"
                        />
                      </div>
                    </div>
                  )}
                  {report.status === 'completed' && report.completionImage && (
                    <div className="mb-5 p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg mt-auto">
                      <p className="text-sm text-[#065F46] mb-2.5 font-semibold flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" /> Completion Verified
                      </p>
                      <div className="overflow-hidden rounded-lg border border-[#A7F3D0] mb-2.5 bg-white aspect-[16/10]">
                        <img
                          src={report.completionImage}
                          alt="Completion evidence"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {report.completionNotes && (
                        <div className="text-sm text-[#141A16] mt-2.5 pl-3 border-l-2 border-[#1A5E3B]/40 break-words line-clamp-2">
                          <span className="font-medium text-[#065F46] block text-xs mb-0.5">Worker Notes</span>
                          {report.completionNotes}
                        </div>
                      )}
                      {report.completedAt && (
                        <p className="text-xs text-[#57605A] mt-2.5 text-right tabular-nums">
                          {formatResolutionTime(report.createdAt, report.completedAt)
                            ? `${formatResolutionTime(report.createdAt, report.completedAt)} · `
                            : ""}
                          Completed on {new Date(report.completedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                  {/* 3-Step Pipeline Tracker */}
                  <div className="mb-4 grid grid-cols-3 gap-1.5 text-[11px] font-medium">
                    <div className={`px-2 py-1 rounded-md text-center ${stepIndex >= 1 ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#FAF9F6] text-[#8A928C]"}`}>
                      1. Submitted
                    </div>
                    <div className={`px-2 py-1 rounded-md text-center ${stepIndex >= 2 ? "bg-[#DBEAFE] text-[#1E40AF]" : "bg-[#FAF9F6] text-[#8A928C]"}`}>
                      2. Approved
                    </div>
                    <div className={`px-2 py-1 rounded-md text-center ${stepIndex >= 3 ? "bg-[#D1FAE5] text-[#065F46]" : "bg-[#FAF9F6] text-[#8A928C]"}`}>
                      3. Cleared
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#57605A] mt-auto pt-4 border-t border-[#E2DDD3]">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => { setSelectedReport(report); setIsDetailOpen(true); }}
                        className="h-8 gap-1.5 bg-[#FAF9F6] border-[#D8D2C5] text-[#141A16] hover:bg-[#EDE9E0]"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Details
                      </Button>
                      <ComplaintModal userEmail={userEmail} report={report} />
                    </div>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        )}
          </TabsContent>

          <TabsContent value="community" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 bg-white border-[#E2DDD3] rounded-xl overflow-hidden h-[420px]">
                <CardContent className="p-0 h-full">
                  <CommunityMap
                    reports={communityReports.filter((r) => r.status !== "rejected")}
                    onMarkerClick={(report) => {
                      setSelectedReport(report)
                      setIsDetailOpen(true)
                    }}
                  />
                </CardContent>
              </Card>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5">
                  <h3 className="text-sm font-semibold text-[#065F46]">Nearby Open Issues</h3>
                  <p className="text-xs text-[#166534] mt-0.5">
                    Confirm existing issues in your area to boost priority instead of filing duplicates.
                  </p>
                </div>

                {communityReports
                  .filter((r) => r.status !== "completed" && r.status !== "rejected")
                  .map((report) => {
                    const conf = confirmations[report.id]
                    const count = conf?.count ?? report.upvotes ?? 0
                    const hasConfirmed = userEmail && conf?.users?.includes(userEmail)
                    return (
                      <Card key={report.id} className="bg-white border-[#E2DDD3] rounded-xl p-3.5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-sm text-[#141A16] truncate">{report.title}</h4>
                            <p className="text-xs text-[#57605A] line-clamp-2 mt-0.5">{report.location}</p>
                          </div>
                          <Badge className={`text-[11px] shrink-0 border ${getStatusColor(report.status)}`}>
                            {report.status}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleConfirmCommunityIssue(report)}
                            className={`h-8 gap-1.5 text-xs ${
                              hasConfirmed
                                ? "bg-[#1A5E3B] text-white border-[#1A5E3B] hover:bg-[#14492D]"
                                : "bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] hover:bg-[#FEF3C7]"
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {hasConfirmed ? "Confirmed" : "Confirm Issue"} ({count})
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => { setSelectedReport(report); setIsDetailOpen(true); }}
                            className="h-8 text-xs text-[#57605A]"
                          >
                            View
                          </Button>
                        </div>
                      </Card>
                    )
                  })}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Report Details Modal */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-xl bg-white border-[#E2DDD3] text-[#141A16] max-h-[90vh] overflow-y-auto p-0">
            <DialogHeader className="bg-[#1A5E3B] text-white px-6 py-5 rounded-t-lg">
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
              <DialogDescription className="text-white/85 text-sm mt-1">
                Report Status, Location &amp; Submitted Evidence
              </DialogDescription>
            </DialogHeader>
            {selectedReport && (
              <div className="p-6 space-y-4 text-sm">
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
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#065F46]/80">
                    <span className="flex items-center gap-1 tabular-nums">
                      <Calendar className="w-3 h-3" />
                      Submitted {new Date(selectedReport.createdAt).toLocaleString()}
                    </span>
                    {selectedReport.coords && (
                      <a
                        href={`https://www.google.com/maps?q=${selectedReport.coords.lat},${selectedReport.coords.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#1A5E3B] hover:underline"
                      >
                        Open in Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>

                {selectedReport.description && selectedReport.description !== "No description provided" && selectedReport.description.trim() !== "" && (
                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
                    <h4 className="font-semibold text-xs text-[#92400E] mb-1">Description</h4>
                    <p className="text-[#141A16] leading-relaxed break-words">{selectedReport.description}</p>
                  </div>
                )}

                {selectedReport.image && (
                  <div>
                    <h4 className="font-semibold mb-2 text-[#141A16]">Evidence Photo</h4>
                    <img
                      src={selectedReport.image || "/placeholder.svg"}
                      alt="Report evidence"
                      className="w-full max-h-80 object-cover rounded-xl border border-[#E2DDD3]"
                    />
                  </div>
                )}

                {selectedReport.video && (
                  <div>
                    <h4 className="font-semibold mb-2 text-[#141A16]">Evidence Video</h4>
                    <video
                      src={selectedReport.video}
                      controls
                      className="w-full max-h-80 object-contain rounded-xl border border-[#E2DDD3] bg-black"
                    />
                  </div>
                )}

                {selectedReport.status === "completed" && selectedReport.completionImage && (
                  <div className="p-4 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-[#065F46] flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4" /> Completion Verified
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
                        src={selectedReport.completionImage}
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
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  )
}
