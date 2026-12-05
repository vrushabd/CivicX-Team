'use client'

import React, { useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Leaf, User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, Sparkles, ArrowRight } from "lucide-react"
import { authService } from "@/lib/auth-service"
import { ThemeToggle } from "@/components/theme-toggle"

export default function SignUpPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter them.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    setIsLoading(true)

    try {
      // Create account using auth service (Firebase or localStorage)
      await authService.signUp(email, password, name)

      localStorage.setItem("userRole", "user")
      localStorage.setItem("userEmail", email)
      localStorage.setItem("userName", name || "User")

      window.location.href = "/dashboard/user"
    } catch (err) {
      console.error(err)
      setError(err.message || "Failed to create account")
    } finally {
      setIsLoading(false)
    }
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
            {/* Left Onboarding Panel */}
            <div className="md:col-span-5 bg-[#1A5E3B] text-white p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-white/15 text-white px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                  New Resident
                </span>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-medium tracking-tight leading-tight">
                    Join your neighborhood cleanup network.
                  </h1>
                  <p className="text-white/80 text-sm mt-2 leading-relaxed">
                    Create a free citizen account to submit photo reports, pin locations, and get notified when sites are cleared.
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 text-xs sm:text-sm text-white/90">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#A7F3D0] shrink-0" />
                    <span>Auto-saved drafts while reporting on mobile</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#A7F3D0] shrink-0" />
                    <span>Live 3-step progress tracking on every ticket</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#A7F3D0] shrink-0" />
                    <span>Confirm nearby issues to speed up response</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs text-white/80">
                <span>Already registered?</span>
                <Link href="/login/user" className="font-semibold text-white hover:underline inline-flex items-center gap-1">
                  Sign In <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Right Sign Up Form */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
              <div className="mb-6">
                <h2 className="font-display text-2xl font-medium text-[#141A16] tracking-tight">Citizen Sign Up</h2>
                <p className="text-sm text-[#57605A] mt-1">Fill in your details to create an account.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="flex items-start gap-2.5 p-3.5 text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-[#141A16] text-sm font-medium">Full Name</Label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#57605A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="pl-10 bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                      required
                    />
                  </div>
                </div>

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

                <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57605A] hover:text-[#141A16] p-1"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword" className="text-[#141A16] text-sm font-medium">Confirm Password</Label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#57605A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pl-10 pr-10 bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((s) => !s)}
                        aria-label={showConfirm ? "Hide password" : "Show password"}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57605A] hover:text-[#141A16] p-1"
                      >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium rounded-lg transition-all shadow-sm mt-2"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Account..." : "Sign Up"}
                </Button>
              </form>

              <p className="text-sm text-center text-[#57605A] mt-5">
                Already have an account?{" "}
                <Link href="/login/user" className="text-[#1A5E3B] hover:underline font-semibold">
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
