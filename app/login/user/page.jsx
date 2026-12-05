"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, AlertCircle, Leaf, Mail, Lock, Eye, EyeOff, MapPin, Camera, Bell, ArrowRight, Sparkles } from "lucide-react"
import { authService } from "@/lib/auth-service"
import { ThemeToggle } from "@/components/theme-toggle"

export default function UserLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("userRole") === "user" && localStorage.getItem("userEmail")) {
      router.replace("/dashboard/user")
    }
  }, [router])

  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    if (!email || !password) {
      setError("Please enter both email and password")
      setIsLoading(false)
      return
    }

    try {
      const userCredential = await authService.signIn(email, password)
      const user = userCredential.user

      localStorage.setItem("userRole", "user")
      localStorage.setItem("userEmail", user.email || email)
      localStorage.setItem("userName", user.displayName || "User")

      router.push("/dashboard/user")
    } catch (err) {
      console.error("Login error:", err.message)

      // Demo login fallback
      if (email === "user@civicx.com" && password === "civix123") {
        localStorage.setItem("userRole", "user")
        localStorage.setItem("userEmail", email)
        localStorage.setItem("userName", "Demo User")
        router.push("/dashboard/user")
      } else {
        setError(err.message || "Invalid credentials. Try user@civicx.com / civix123 for demo access.")
      }
    }

    setIsLoading(false)
  }

  const fillDemo = () => {
    setEmail("user@civicx.com")
    setPassword("civix123")
    setError("")
  }

  return (
    <div className="min-h-screen bg-[#F2F7F4] bg-[radial-gradient(circle_at_top_left,_#DCFCE7_0%,_transparent_42%),radial-gradient(circle_at_bottom_right,_#DBEAFE_0%,_transparent_42%)] text-[#141A16] flex flex-col">
      <header className="border-t-2 border-t-[#1A5E3B] border-b border-[#D5E3DA] bg-white/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-[18px] h-[18px]" />
            </div>
            <span className="text-base font-medium tracking-tight text-[#141A16]">PickUpNow</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/" className="inline-flex items-center text-xs sm:text-sm font-medium text-[#57605A] hover:text-[#1A5E3B] transition-colors group whitespace-nowrap">
              <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-0.5 transition-transform" />
              <span className="hidden sm:inline">Back to </span>Home
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-3 sm:px-6 py-8 sm:py-12">
        <Card className="w-full max-w-4xl bg-white border-[#D5E3DA] shadow-[0_8px_30px_rgba(20,26,22,0.08)] rounded-2xl overflow-hidden py-0 gap-0 animate-enter">
          <div className="grid md:grid-cols-12">
            {/* Left Brand & Highlights Panel */}
            <div className="md:col-span-5 bg-[#1A5E3B] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/15 text-white px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                  Citizen Portal
                </span>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight leading-tight">
                    Keep your street clean and tracked.
                  </h1>
                  <p className="text-white/80 text-sm mt-2 leading-relaxed">
                    Sign in to report issues in seconds and follow cleanup verification from start to finish.
                  </p>
                </div>

                <div className="space-y-3 pt-2 text-sm">
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Camera className="w-3.5 h-3.5 text-[#FDE68A]" />
                    </div>
                    <span className="text-white/90 text-xs sm:text-sm leading-snug">AI photo check auto-fills issue category &amp; urgency</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#A7F3D0]" />
                    </div>
                    <span className="text-white/90 text-xs sm:text-sm leading-snug">View community map &amp; confirm nearby open reports</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-md bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                      <Bell className="w-3.5 h-3.5 text-[#BFDBFE]" />
                    </div>
                    <span className="text-white/90 text-xs sm:text-sm leading-snug">Real-time notifications &amp; before/after cleanup proof</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs text-white/80">
                <span>Municipal staff?</span>
                <Link href="/login/admin" className="font-semibold text-white hover:underline inline-flex items-center gap-1">
                  Admin Login <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Right Login Form */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-medium text-[#141A16] tracking-tight">Citizen Sign In</h2>
                <p className="text-sm text-[#57605A] mt-1">Enter your account credentials to continue.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2.5 p-3.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[#141A16] text-sm font-medium">Email</Label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#57605A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-[#141A16] text-sm font-medium">Password</Label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#57605A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 pr-10 bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57605A] hover:text-[#141A16] p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium rounded-lg transition-all shadow-sm mt-2"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>

                <p className="text-sm text-center text-[#57605A] pt-1">
                  Don&apos;t have an account?{" "}
                  <Link href="/register/user" className="text-[#1A5E3B] hover:underline font-semibold">
                    Create Account
                  </Link>
                </p>
              </form>

              <div className="mt-5 p-3.5 bg-[#FFFBEB] rounded-xl border border-[#FDE68A] flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-[#92400E]">
                  <strong className="font-semibold">Demo Account:</strong>{" "}
                  <span className="font-mono select-all">user@civicx.com</span> /{" "}
                  <span className="font-mono select-all">civix123</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={fillDemo}
                  className="h-7 px-2.5 text-xs bg-white border-[#FDE68A] text-[#92400E] hover:bg-[#FEF3C7]"
                >
                  Use Demo
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
