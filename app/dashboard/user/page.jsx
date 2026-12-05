"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NotificationSystem } from "@/components/notifications/notification-system"
import { ComplaintModal } from "@/components/complaint-modal"
import { Plus, MapPin, Clock, CheckCircle, AlertCircle, LogOut, Leaf } from "lucide-react"
import { getUserReports } from "@/lib/data-service"

export default function UserDashboard() {
  const [userEmail, setUserEmail] = useState("")
  const [reports, setReports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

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

    // Load user's reports from Firebase
    const loadUserReports = async () => {
      try {
        setIsLoading(true)
        const userReports = await getUserReports(email)
        setReports(userReports)
      } catch (error) {
        console.error("Error loading user reports:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUserReports()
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

  return (
    <div className="min-h-screen bg-[#F2F7F4] text-[#141A16] overflow-x-hidden">
      <header className="sticky top-0 z-50 border-t-2 border-t-[#1A5E3B] border-b border-[#E2DDD3] bg-white/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white">
                <Leaf className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-[#141A16] hidden sm:inline">PickUpNow</span>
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
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {reports.map((report) => {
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
                className={`overflow-hidden bg-white border-[#E2DDD3] ${topStripe} hover:border-[#1A5E3B]/40 shadow-[0_1px_4px_rgba(20,26,22,0.04)] hover:shadow-[0_6px_20px_rgba(20,26,22,0.07)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col rounded-xl group`}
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
                          Completed on {new Date(report.completedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57605A] mt-auto pt-4 border-t border-[#E2DDD3]">
                    <span className="flex items-center gap-1.5 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      Reported on {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <Badge variant="outline" className="capitalize border-[#D8D2C5] text-[#57605A] font-normal">{report.type} Issue</Badge>
                      <ComplaintModal userEmail={userEmail} report={report} />
                    </div>
                  </div>
                </CardContent>
              </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
