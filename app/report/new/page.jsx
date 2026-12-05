"use client";

export const dynamic = "force-dynamic";
// 🚀 prevents pre-rendering completely — only runs in browser

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import nextDynamic from "next/dynamic";
import { createReport, uploadImage, createNotification, getReports, confirmReport, getReportConfirmations } from "@/lib/data-service";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MapPin,
  Camera,
  Upload,
  AlertTriangle,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Video,
  Sparkles,
  ThumbsUp,
  Leaf,
  Navigation,
} from "lucide-react";

const ReportMap = nextDynamic(() => import("@/components/map/ReportMap"), {
  ssr: false,
});
import LocationAutocomplete from "@/components/map/LocationAutocomplete";
import { ThemeToggle } from "@/components/theme-toggle";

export default function NewReport() {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "garbage",
    severity: "medium",
    location: "",
    coords: null,
    imageFile: null,
    videoFile: null,
  });

  const [existingReports, setExistingReports] = useState([]);
  const [nearbyMatches, setNearbyMatches] = useState([]);
  const [confirmedMap, setConfirmedMap] = useState({});
  const [draftRestored, setDraftRestored] = useState(false);

  const [preselectedImageUrl, setPreselectedImageUrl] = useState(null);
  const [preselectedVideoUrl, setPreselectedVideoUrl] = useState(null);

  const [imagePreview, setImagePreview] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const videoInputRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [isValidatingImage, setIsValidatingImage] = useState(false);
  const [imageValidation, setImageValidation] = useState(null);
  const fileInputRef = useRef(null);
  const router = useRouter();

  // only run in browser
  useEffect(() => {
    if (typeof window === "undefined") return;
    let role = localStorage.getItem("userRole");
    if (!role) {
      try {
        const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
        if (currentUser?.email) {
          role = currentUser.role || "user";
          localStorage.setItem("userRole", role);
          localStorage.setItem("userEmail", currentUser.email);
        }
      } catch {
        // ignore
      }
    }
    if (role !== "user") {
      router.push("/login/user");
      return;
    }

    setConfirmedMap(getReportConfirmations());

    try {
      const savedDraft = localStorage.getItem("civicx_report_draft");
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.title || parsed.location || parsed.description) {
          setFormData((prev) => ({
            ...prev,
            title: parsed.title || "",
            description: parsed.description || "",
            type: parsed.type || "garbage",
            severity: parsed.severity || "medium",
            location: parsed.location || "",
            coords: parsed.coords || null,
          }));
          setDraftRestored(true);
        }
      }
    } catch {
      // ignore invalid draft
    }

    getReports()
      .then((all) => setExistingReports(all || []))
      .catch(() => {});
  }, [router]);

  // Auto-save form draft locally
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!formData.title && !formData.location && !formData.description) return;
    try {
      localStorage.setItem(
        "civicx_report_draft",
        JSON.stringify({
          title: formData.title,
          description: formData.description,
          type: formData.type,
          severity: formData.severity,
          location: formData.location,
          coords: formData.coords,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [formData.title, formData.description, formData.type, formData.severity, formData.location, formData.coords]);

  // Check for nearby open reports to prevent duplicates
  useEffect(() => {
    if (!existingReports.length) return;
    const openReports = existingReports.filter(
      (r) => r.status !== "completed" && r.status !== "rejected"
    );

    const matches = openReports.filter((r) => {
      if (formData.coords && r.coords?.lat != null && r.coords?.lng != null) {
        const dLat = Math.abs(r.coords.lat - formData.coords.lat);
        const dLng = Math.abs(r.coords.lng - formData.coords.lng);
        if (dLat < 0.01 && dLng < 0.01) return true;
      }
      if (formData.location && formData.location.trim().length >= 4 && r.location) {
        const firstToken = formData.location.split(",")[0].trim().toLowerCase();
        if (firstToken.length >= 4 && r.location.toLowerCase().includes(firstToken)) {
          return true;
        }
      }
      return false;
    });

    setNearbyMatches(matches.slice(0, 2));
  }, [formData.coords, formData.location, existingReports]);

  const validateImageWithAI = async (dataUrl) => {
    setIsValidatingImage(true);
    setImageValidation(null);
    try {
      const res = await fetch("/api/validate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData: dataUrl }),
      });
      const result = await res.json();
      setImageValidation(result);

      if (result.isValid) {
        setFormData((prev) => ({
          ...prev,
          type: result.issueType && result.issueType !== "none" ? result.issueType : prev.type,
          severity: result.severity || prev.severity,
          title: prev.title.trim() ? prev.title : (result.suggestedTitle || prev.title),
          description: prev.description.trim() ? prev.description : (result.message || prev.description),
        }));
      }
    } catch (err) {
      console.error("AI image validation error:", err);
    } finally {
      setIsValidatingImage(false);
    }
  };

  const handleConfirmExisting = async (report) => {
    const email = localStorage.getItem("userEmail") || "citizen@civicx.com";
    const res = await confirmReport(report.id, email, report.upvotes || 0);
    setConfirmedMap((prev) => ({
      ...prev,
      [report.id]: { count: res.count, users: res.confirmed ? [email] : [] },
    }));
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith("video/")) {
      setFormData((prev) => ({ ...prev, videoFile: file, imageFile: null }));
      setPreselectedImageUrl(null);
      setPreselectedVideoUrl(null);
      setImagePreview(null);

      const reader = new FileReader();
      reader.onload = (event) => {
        setVideoPreview(event.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      setFormData((prev) => ({ ...prev, imageFile: file, videoFile: null }));
      setPreselectedVideoUrl(null);
      setPreselectedImageUrl(null);
      setVideoPreview(null);

      const reader = new FileReader();
      reader.onload = (event) => {
        setImagePreview(event.target.result);
        validateImageWithAI(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  async function reverseGeocode(lat, lon) {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await res.json();
      return data.display_name;
    } catch (err) {
      return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const place = await reverseGeocode(lat, lng);

        setFormData((prev) => ({
          ...prev,
          location: place,
          coords: { lat, lng },
        }));
        setLocationError("");
      },
      () => setLocationError("Unable to get location")
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("Form submission started");

    if (!formData.title || !formData.location) {
      alert("Please fill required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      let imageUrl = null;

      // Use pre-selected image if available and no new file uploaded
      if (preselectedImageUrl && !formData.imageFile) {
        imageUrl = preselectedImageUrl;
      }

      // Upload image if one was selected (overrides pre-selected)
      if (formData.imageFile) {
        console.log("Attempting to upload image...");
        try {
          imageUrl = await uploadImage(formData.imageFile, "reports");
          console.log("Image uploaded successfully:", imageUrl);
        } catch (error) {
          console.error("Error uploading image:", error);
          // Continue even if image upload fails
        }
      }

      let videoUrl = null;

      // Use pre-selected video if available and no new file uploaded
      if (preselectedVideoUrl && !formData.videoFile) {
        videoUrl = preselectedVideoUrl;
      }

      if (formData.videoFile) {
        console.log("Attempting to upload video...");
        try {
          // We reuse uploadImage service as it handles generic file uploads to storage
          videoUrl = await uploadImage(formData.videoFile, "reports");
          console.log("Video uploaded successfully:", videoUrl);
        } catch (error) {
          console.error("Error uploading video:", error);
        }
      }

      // Get user email from localStorage
      const userEmail = localStorage.getItem("userEmail");
      console.log("User email:", userEmail);

      if (!userEmail) {
        alert("User email not found. Please login again.");
        router.push("/login");
        return;
      }

      // Create the report with all data
      const reportData = {
        title: formData.title,
        description: formData.description?.trim() || "No description provided",
        location: formData.location,
        coords: formData.coords,
        image: imageUrl, // Use the uploaded image URL
        video: videoUrl,
        userEmail,
        status: "pending",
        type: formData.type || "garbage",
        severity: formData.severity || "medium",
        aiValidation: imageValidation || null,
      };

      console.log("Creating report with data:", reportData);

      const reportId = await createReport(reportData);

      console.log("Report created successfully with ID:", reportId);

      // Notify Admins
      await createNotification({
        type: "new_report",
        title: "New Report Submitted",
        message: `A new report "${formData.title}" has been submitted for ${formData.location}`,
        recipientRole: "admin", // Notify all admins
        reportId: reportId
      });

      localStorage.removeItem("civicx_report_draft");
      alert("Report submitted successfully!");
      router.push("/dashboard/user");
    } catch (error) {
      console.error("Error submitting report:", error);
      console.error("Error details:", error.message, error.stack);
      alert(`Failed to submit report: ${error.message || "Please try again."}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F7F4] bg-[radial-gradient(circle_at_top_left,_#DCFCE7_0%,_transparent_40%)] text-[#141A16]">
      <header className="sticky top-0 z-50 border-t-2 border-t-[#1A5E3B] border-b border-[#D5E3DA] bg-white/90 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/dashboard/user" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="w-9 h-9 bg-[#1A5E3B] rounded-lg flex items-center justify-center text-white shadow-sm">
              <Leaf className="w-[18px] h-[18px]" />
            </div>
            <span className="text-base font-medium tracking-tight text-[#141A16]">PickUpNow</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/dashboard/user"
              className="inline-flex items-center text-xs sm:text-sm font-medium text-[#57605A] hover:text-[#1A5E3B] transition-colors group whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-0.5 transition-transform" />
              <span className="hidden sm:inline">Back to </span>Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
        <Card className="bg-white border-[#D5E3DA] shadow-[0_6px_24px_rgba(20,26,22,0.07)] rounded-xl overflow-hidden py-0 gap-0">
          <CardHeader className="bg-[#1A5E3B] text-white px-4 sm:px-6 py-4 sm:py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FEF3C7] text-[#B45309] rounded-lg flex items-center justify-center shadow-sm shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="font-display text-xl sm:text-2xl font-medium text-white tracking-tight">
                    Report a Civic Issue
                  </CardTitle>
                  <CardDescription className="text-white/85 text-xs sm:text-sm mt-0.5">
                    Upload a photo for AI auto-fill, pin the spot on the map, and submit in seconds.
                  </CardDescription>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium bg-white/15 text-white px-2.5 sm:px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5 text-[#FDE68A]" />
                Gemini AI Enabled
              </span>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            {draftRestored && (
              <div className="mb-5 p-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-between gap-2 text-xs text-[#1E40AF]">
                <span>Saved draft restored automatically.</span>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("civicx_report_draft");
                    setFormData((p) => ({ ...p, title: "", description: "", type: "garbage", severity: "medium", location: "", coords: null }));
                    setDraftRestored(false);
                  }}
                  className="font-semibold hover:underline"
                >
                  Clear Draft
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-6 lg:gap-8">
              {/* LEFT COLUMN: Evidence + Details */}
              <div className="lg:col-span-6 space-y-5">
                {/* EVIDENCE SECTION (Photo-first for AI auto-fill) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="text-[#141A16] text-sm font-medium">1. Photo or Video Evidence</Label>
                    <span className="text-[11px] font-medium text-[#1A5E3B] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                      Auto-fills details
                    </span>
                  </div>
                  <div className="border-2 border-dashed border-[#1A5E3B]/30 bg-[#F3F8F5] rounded-xl p-6 text-center hover:border-[#1A5E3B]/60 hover:bg-[#ECF5EF] transition-colors group">
                    {videoPreview ? (
                      <div className="relative inline-block w-full">
                        <video
                          src={videoPreview}
                          controls
                          className="w-full h-auto max-h-64 object-contain rounded-lg border border-[#E2DDD3] bg-black"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => { setVideoPreview(null); setPreselectedVideoUrl(null); setFormData(p => ({ ...p, videoFile: null })) }}
                          className="absolute top-2 right-2 rounded-full h-8 w-8 p-0"
                        >
                          ×
                        </Button>
                      </div>
                    ) : imagePreview ? (
                      <div className="relative inline-block w-full">
                        <img
                          src={imagePreview}
                          className="w-full h-auto max-h-64 object-cover rounded-lg border border-[#E2DDD3]"
                          alt="Preview"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => { setImagePreview(null); setPreselectedImageUrl(null); setImageValidation(null); setFormData(p => ({ ...p, imageFile: null })) }}
                          className="absolute top-2 right-2 rounded-full h-8 w-8 p-0"
                        >
                          ×
                        </Button>
                      </div>
                    ) : (
                      <div className="py-4 flex flex-col items-center justify-center gap-2.5 text-[#57605A] cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className="flex gap-3">
                          <div className="w-11 h-11 bg-[#E5EFE8] text-[#1A5E3B] rounded-full flex items-center justify-center border border-[#C6DFCF] group-hover:scale-105 transition-transform">
                            <Camera className="w-5 h-5" />
                          </div>
                          <div className="w-11 h-11 bg-[#FEF3C7] text-[#B45309] rounded-full flex items-center justify-center border border-[#FDE68A] group-hover:scale-105 transition-transform">
                            <Video className="w-5 h-5" />
                          </div>
                        </div>
                        <p className="text-sm font-medium text-[#141A16]">Click to upload photo or video</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); fileInputRef.current?.click(); }}
                          className="mt-1 bg-white border-[#1A5E3B]/30 text-[#1A5E3B] hover:bg-[#1A5E3B] hover:text-white transition-colors"
                        >
                          <Upload className="w-3.5 h-3.5 mr-1.5" />
                          Select File
                        </Button>
                      </div>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleMediaUpload}
                      className="hidden"
                    />
                  </div>

                  {isValidatingImage && (
                    <div className="mt-2 p-3 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center gap-2.5 text-xs font-medium text-[#1E40AF]">
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      Analyzing photo with Gemini AI to detect category &amp; urgency...
                    </div>
                  )}

                  {imageValidation && !isValidatingImage && (
                    <div className={`mt-2 p-3.5 rounded-xl border text-xs space-y-1 ${
                      imageValidation.isValid
                        ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]"
                        : "bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]"
                    }`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          {imageValidation.isValid
                            ? `AI Detected: ${imageValidation.issueType} (${imageValidation.severity || "medium"} urgency)`
                            : "AI Check: Civic issue not clearly visible"}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/80 font-semibold tabular-nums">
                          {imageValidation.confidence}% confidence
                        </span>
                      </div>
                      <p className="opacity-90 leading-relaxed">{imageValidation.message}</p>
                    </div>
                  )}
                </div>

                {/* TITLE */}
                <div className="space-y-1.5">
                  <Label className="text-[#141A16] text-sm font-medium">2. Issue Title <span className="text-[#B91C1C]">*</span></Label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, title: e.target.value }))
                    }
                    placeholder="e.g., Overflowing dumpster on Main St"
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B] focus-visible:ring-[#1A5E3B]/20 h-11"
                    required
                  />
                </div>

                {/* CATEGORY */}
                <div className="space-y-1.5">
                  <Label className="text-[#141A16] text-sm font-medium">Issue Category</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "garbage", label: "Garbage" },
                      { id: "pothole", label: "Pothole" },
                      { id: "streetlight", label: "Streetlight" },
                      { id: "sidewalk", label: "Sidewalk" },
                      { id: "other", label: "Other" },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, type: cat.id }))}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          formData.type === cat.id
                            ? "bg-[#1A5E3B] text-white border-[#1A5E3B]"
                            : "bg-[#FAF9F6] text-[#57605A] border-[#D8D2C5] hover:bg-[#EDE9E0]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SEVERITY */}
                <div className="space-y-1.5">
                  <Label className="text-[#141A16] text-sm font-medium">Urgency / Severity</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "low", label: "Low", dot: "bg-[#1A5E3B]", active: "bg-[#ECFDF5] text-[#065F46] border-[#1A5E3B]" },
                      { id: "medium", label: "Medium", dot: "bg-[#D97706]", active: "bg-[#FFFBEB] text-[#92400E] border-[#D97706]" },
                      { id: "urgent", label: "Urgent", dot: "bg-[#DC2626]", active: "bg-[#FEF2F2] text-[#991B1B] border-[#DC2626]" },
                    ].map((sev) => (
                      <button
                        key={sev.id}
                        type="button"
                        onClick={() => setFormData((p) => ({ ...p, severity: sev.id }))}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 ${
                          formData.severity === sev.id
                            ? sev.active
                            : "bg-[#FAF9F6] text-[#57605A] border-[#D8D2C5] hover:bg-[#EDE9E0]"
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full ${sev.dot}`} />
                        {sev.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* DESCRIPTION */}
                <div className="space-y-1.5">
                  <Label className="text-[#141A16] text-sm font-medium">Description (Optional)</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Add helpful details (auto-filled when Gemini analyzes your photo)..."
                    rows={3}
                    className="bg-white border-[#D8D2C5] text-[#141A16] placeholder:text-[#8A928C] focus-visible:border-[#1A5E3B]"
                  />
                </div>
              </div>

              {/* RIGHT COLUMN: Location + Map + Submit */}
              <div className="lg:col-span-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[#141A16] text-sm font-medium">3. Location <span className="text-[#B91C1C]">*</span></Label>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <LocationAutocomplete
                          value={formData.location}
                          coords={formData.coords}
                          onChange={(val) =>
                            setFormData((p) => ({
                              ...p,
                              location: val,
                            }))
                          }
                          onSelect={({ location, lat, lng }) => {
                            setFormData(p => ({
                              ...p,
                              location,
                              coords: { lat, lng }
                            }))
                          }}
                          className="w-full"
                        />
                      </div>
                      <Button
                        type="button"
                        onClick={getCurrentLocation}
                        className="bg-[#1A5E3B] hover:bg-[#14492D] text-white h-10 px-3.5 gap-1.5 shrink-0"
                        title="Use Current Location"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline text-xs font-medium">Use GPS</span>
                      </Button>
                    </div>

                    {locationError && (
                      <p className="text-[#B91C1C] text-sm flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> {locationError}
                      </p>
                    )}
                  </div>

                  {/* map container */}
                  <div className="rounded-xl overflow-hidden border border-[#D5E3DA]">
                    <ReportMap
                      coords={formData.coords}
                      locationText={formData.location}
                      onLocationChange={(place, coords) =>
                        setFormData((p) => ({ ...p, location: place, coords }))
                      }
                    />
                  </div>

                  {/* Nearby Duplicate Prevention Banner */}
                  {nearbyMatches.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#92400E] flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                          Similar open issue already reported nearby
                        </span>
                        <span className="text-[11px] text-[#92400E]/80">Confirm instead of duplicating</span>
                      </div>
                      <div className="space-y-2">
                        {nearbyMatches.map((match) => {
                          const conf = confirmedMap[match.id];
                          const count = conf?.count ?? match.upvotes ?? 0;
                          return (
                            <div
                              key={match.id}
                              className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#FDE68A] rounded-lg p-2.5 text-xs"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-[#141A16] truncate">{match.title}</div>
                                <div className="text-[#57605A] truncate">{match.location}</div>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleConfirmExisting(match)}
                                className="h-8 gap-1.5 bg-[#FEF3C7] border-[#FDE68A] text-[#92400E] hover:bg-[#FDE68A] shrink-0"
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                Confirm ({count})
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full h-12 bg-[#1A5E3B] hover:bg-[#14492D] text-white text-base font-medium rounded-xl shadow-sm transition-all hover:-translate-y-0.5"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Submitting Report...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Submit Report
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
