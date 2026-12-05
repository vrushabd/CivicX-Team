'use client'

import React, { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Leaf } from "lucide-react"
import { authService } from "@/lib/auth-service"
import { ThemeToggle } from "@/components/theme-toggle"

export default function SignUpPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      alert("Passwords do not match ❌")
      return
    }

    setIsLoading(true)

    try {
      // Create account using auth service (Firebase or localStorage)
      await authService.signUp(email, password, name)

      localStorage.setItem("userRole", "user")
      localStorage.setItem("userEmail", email)
      localStorage.setItem("userName", name || "User")

      alert("Account created successfully 🎉")
      window.location.href = "/dashboard/user"
    } catch (error) {
      console.error(error)
      alert(error.message || "Failed to create account")
    } finally {
      setIsLoading(false)
    }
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
            <CardHeader className="bg-[#1A5E3B] text-white px-6 py-5">
              <CardTitle className="font-display text-2xl font-medium text-white tracking-tight">Citizen Sign Up</CardTitle>
              <CardDescription className="text-white/85 text-sm">
                Create an account to report civic issues in your neighborhood.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-[#141A16] text-sm font-medium">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-[#141A16] text-sm font-medium">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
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
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-[#141A16] text-sm font-medium">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-[#1A5E3B] hover:bg-[#14492D] text-white font-medium rounded-lg transition-colors mt-2"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating Account..." : "Sign Up"}
                </Button>
              </form>

              <p className="text-sm text-center text-[#57605A] mt-5">
                Already have an account?{" "}
                <Link href="/login/user" className="text-[#1A5E3B] hover:underline font-medium">
                  Sign In
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
