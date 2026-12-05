"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Shield, ArrowLeft, AlertCircle, Leaf } from "lucide-react"
import { authService } from "@/lib/auth-service"
import { ThemeToggle } from "@/components/theme-toggle"

export default function AdminLogin() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("userRole") === "admin" && localStorage.getItem("userEmail")) {
      router.replace("/dashboard/admin")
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

    if (!email.includes("@")) {
      setError("Please enter a valid email address")
      setIsLoading(false)
      return
    }

    try {
      // Try signing in with auth service
      const userCredential = await authService.signIn(email, password)
      const user = userCredential.user

      // For admin, check if user is in admin list or has admin email
      if (email.includes("admin")) {
        localStorage.setItem("userRole", "admin")
        localStorage.setItem("userEmail", user.email || email)
        localStorage.setItem("userName", user.displayName || "Admin")
        router.push("/dashboard/admin")
      } else {
        setError("This account does not have admin privileges")
      }
    } catch (err) {
      console.error("Admin login error:", err.message)

      // Demo login fallback
      if (email === "admin@civicx.com" && password === "admin123") {
        localStorage.setItem("userRole", "admin")
        localStorage.setItem("userEmail", email)
        localStorage.setItem("userName", "Demo Admin")
        router.push("/dashboard/admin")
      } else {
        setError(err.message || "Invalid credentials. Try admin@civicx.com / admin123 for demo access.")
      }
    }

    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#141A16] flex flex-col">
      <header className="border-b border-[#E2DDD3] bg-[#F6F4EF]">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-[18px] h-[18px]" />
            </div>
            <span className="text-base font-medium tracking-tight text-[#141A16]">PickUpNow</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/" className="inline-flex items-center text-sm font-medium text-[#57605A] hover:text-[#141A16] transition-colors group">
              <ArrowLeft className="w-4 h-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" />
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <Card className="bg-white border-[#E2DDD3] shadow-[0_4px_20px_rgba(20,26,22,0.06)] rounded-xl overflow-hidden py-0 gap-0">
            <CardHeader className="bg-[#1E3A8A] text-white px-6 py-5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#BFDBFE] mb-1">
                <Shield className="w-3.5 h-3.5" />
                Municipal Operations
              </div>
              <CardTitle className="font-display text-2xl font-medium text-white tracking-tight">Admin Sign In</CardTitle>
              <CardDescription className="text-white/85 text-sm">
                Manage civic reports, incident map pins, and crew completions.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleLogin} className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2.5 p-3.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[#141A16] text-sm font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@civicx.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password" className="text-[#141A16] text-sm font-medium">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium rounded-lg transition-colors mt-2"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>

              <div className="mt-6 p-3.5 bg-[#EDE9E0]/70 rounded-lg border border-[#E2DDD3]">
                <p className="text-xs text-[#57605A] text-center">
                  <strong className="text-[#141A16]">Demo Access:</strong>{" "}
                  <span className="text-[#1A5E3B] select-all font-mono">admin@civicx.com</span> /{" "}
                  <span className="text-[#1A5E3B] select-all font-mono">admin123</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
