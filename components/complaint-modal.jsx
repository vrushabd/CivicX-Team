"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { MessageSquare, Send } from "lucide-react"
import { toast } from "sonner"

export function ComplaintModal({ userEmail, report }) {
    const [open, setOpen] = useState(false)
    const [complaint, setComplaint] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async () => {
        if (!complaint.trim()) {
            toast.error("Please enter your complaint")
            return
        }

        setIsSubmitting(true)

        try {
            // Construct the message with report details if available
            let messageBody = complaint
            if (report) {
                messageBody += `\n\n--- Related Report Details ---\nTitle: ${report.title}\nDescription: ${report.description}\nLocation: ${report.location}\nReport ID: ${report.id}`
            }

            const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
            let sent = false

            if (accessKey) {
                try {
                    const response = await fetch("https://api.web3forms.com/submit", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Accept: "application/json",
                        },
                        body: JSON.stringify({
                            access_key: accessKey,
                            email: userEmail || "citizen@civicx.com",
                            message: messageBody,
                            subject: report ? `Complaint regarding report: ${report.title}` : `New Complaint from ${userEmail || "Citizen"}`,
                            from_name: "CivicX Complaint System",
                        }),
                    })
                    const result = await response.json().catch(() => ({}))
                    if (response.ok && result.success !== false) {
                        sent = true
                    }
                } catch (web3Err) {
                    console.warn("Web3Forms failed, trying local API fallback:", web3Err)
                }
            }

            if (!sent) {
                const fallbackRes = await fetch("/api/send-complaint", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        complaint: messageBody,
                        userEmail: userEmail || "citizen@civicx.com",
                    }),
                })
                if (!fallbackRes.ok) {
                    throw new Error("Failed to send complaint")
                }
            }

            toast.success("Complaint sent successfully")
            setComplaint("")
            setOpen(false)
        } catch (error) {
            console.error("Error sending complaint:", error)
            toast.error("Failed to send complaint. Please try again.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 px-2.5 sm:px-3 gap-2 border-[#D8D2C5] bg-white text-[#991B1B] hover:bg-[#FEF2F2] hover:border-[#FECACA] hover:text-[#991B1B]">
                    <MessageSquare className="w-4 h-4" />
                    <span className="hidden sm:inline">File Complaint</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-[425px] bg-white border-[#E2DDD3] text-[#141A16]">
                <DialogHeader>
                    <DialogTitle className="font-display text-xl font-medium text-[#141A16]">File a Complaint</DialogTitle>
                    <DialogDescription className="text-[#57605A]">
                        Describe your issue below. We will review it and get back to you via email.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <Textarea
                        id="complaint"
                        placeholder="Type your complaint here..."
                        className="min-h-[150px] bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B]"
                        value={complaint}
                        onChange={(e) => setComplaint(e.target.value)}
                    />
                </div>
                <DialogFooter>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className="bg-[#1A5E3B] hover:bg-[#14492D] text-white w-full sm:w-auto"
                    >
                        {isSubmitting ? (
                            "Sending..."
                        ) : (
                            <>
                                <Send className="w-4 h-4 mr-2" />
                                Submit Complaint
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
