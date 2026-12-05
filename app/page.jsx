import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight, Leaf, MapPin, CheckCircle2, Shield, Camera, Bell } from "lucide-react"
import { TypingPhrase } from "@/components/typing-phrase"
import { ThemeToggle } from "@/components/theme-toggle"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F2F7F4] bg-[radial-gradient(circle_at_top_left,_#DCFCE7_0%,_transparent_42%),radial-gradient(circle_at_bottom_right,_#DBEAFE_0%,_transparent_42%)] text-[#141A16] flex flex-col">
      <header className="border-b border-[#D5E3DA] bg-white/90 backdrop-blur-sm sticky top-0 z-50 border-t-2 border-t-[#1A5E3B]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#1A5E3B] flex items-center justify-center text-white transition-transform duration-150 group-hover:scale-105 shadow-sm">
              <Leaf className="w-[18px] h-[18px]" />
            </div>
            <span className="text-base font-medium tracking-tight text-[#141A16]">PickUpNow</span>
          </Link>

          <nav className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <ThemeToggle />
            <Link
              href="/login/user"
              className="text-xs sm:text-sm font-medium text-[#57605A] hover:text-[#1A5E3B] px-2 sm:px-3 py-1.5 rounded-md transition-colors whitespace-nowrap"
            >
              <span className="hidden sm:inline">Citizen </span>Sign In
            </Link>
            <Link href="/login/admin">
              <Button
                size="sm"
                className="bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium text-xs sm:text-sm px-2.5 sm:px-3 whitespace-nowrap"
              >
                Admin<span className="hidden sm:inline"> Portal</span>
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 md:py-20 w-full">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6 animate-enter">
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-[3.5rem] font-medium text-[#141A16] tracking-[-0.025em] leading-[1.1] text-balance">
                Neighborhood waste reporting, tracked from{" "}
                <TypingPhrase text="street photo" />{" "}
                to cleared site.
              </h1>

              <p className="text-base sm:text-lg text-[#57605A] max-w-xl leading-relaxed text-pretty">
                Pin an overflowing bin or dumped waste on the map, attach a photo or video, and follow municipal crew verification through completion.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <Link href="/login/user" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto h-11 px-6 bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium rounded-lg shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0">
                    Login as Citizen
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <Link href="/login/admin" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto h-11 px-6 border-[#93C5FD] bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1E3A8A] font-medium rounded-lg transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    Login as Admin
                  </Button>
                </Link>
              </div>

              <div className="pt-6 border-t border-[#D5E3DA] grid sm:grid-cols-3 gap-4 text-sm">
                <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1A5E3B] text-white flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#064E3B]">Pin &amp; Search</div>
                    <p className="text-[#166534] text-xs mt-0.5 leading-relaxed">Exact street coordinates via interactive map.</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#D97706] text-white flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#78350F]">Visual Proof</div>
                    <p className="text-[#92400E] text-xs mt-0.5 leading-relaxed">AI check plus before/after cleanup logs.</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1E3A8A]">Status Alerts</div>
                    <p className="text-[#1E40AF] text-xs mt-0.5 leading-relaxed">Live updates when crews clear a site.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 animate-enter" style={{ animationDelay: "90ms" }}>
              <div className="bg-white border border-[#D5E3DA] rounded-xl shadow-[0_6px_24px_rgba(20,26,22,0.08)] overflow-hidden">
                <div className="px-6 py-4 bg-[#1A5E3B] text-white flex items-center justify-between">
                  <span className="text-sm font-semibold">Select Portal</span>
                  <span className="text-xs font-medium bg-[#FEF3C7] text-[#92400E] px-2.5 py-0.5 rounded-full">
                    CivicX Dispatch
                  </span>
                </div>

                <div className="divide-y divide-[#E2DDD3]">
                  <Link
                    href="/login/user"
                    className="block p-6 hover:bg-[#ECFDF5]/60 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#1A5E3B] text-white flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h2 className="text-base font-semibold text-[#141A16] group-hover:text-[#1A5E3B] transition-colors">
                            Citizen Portal
                          </h2>
                          <p className="text-sm text-[#57605A] leading-relaxed">
                            Submit new garbage reports, upload site photos, and file follow-up complaints.
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#1A5E3B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                    </div>
                  </Link>

                  <Link
                    href="/login/admin"
                    className="block p-6 hover:bg-[#EFF6FF]/70 transition-colors group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition-transform">
                          <Shield className="w-5 h-5" />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <h2 className="text-base font-semibold text-[#141A16] group-hover:text-[#2563EB] transition-colors">
                            Admin Portal
                          </h2>
                          <p className="text-sm text-[#57605A] leading-relaxed">
                            Inspect live incident pins, approve incoming reports, and upload completion proof.
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#2563EB] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                    </div>
                  </Link>
                </div>

                <div className="px-6 py-4 bg-[#FFFBEB] border-t border-[#FDE68A] flex flex-wrap items-center justify-between gap-2 text-xs text-[#92400E]">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#D97706]" />
                    New resident?
                  </span>
                  <Link href="/register/user" className="font-semibold text-[#1A5E3B] hover:underline">
                    Create a citizen account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
