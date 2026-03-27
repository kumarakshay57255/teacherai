"use client"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  academicApi,
  textbookApi,
  Board,
  Class,
  Subject,
  TextbookDraftSummary,
} from "@/lib/api"
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2,
  BookOpen,
  Trash2,
  Eye,
  Send,
  RefreshCw,
} from "lucide-react"
import Link from "next/link"

export default function TextbookPage() {
  // Academic selectors
  const [boards, setBoards] = useState<Board[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [selectedBoard, setSelectedBoard] = useState("")
  const [selectedClass, setSelectedClass] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")

  // Upload state
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState("")
  const [uploadError, setUploadError] = useState("")

  // Drafts
  const [drafts, setDrafts] = useState<TextbookDraftSummary[]>([])
  const [loadingDrafts, setLoadingDrafts] = useState(true)
  const [publishingId, setPublishingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Load boards on mount
  useEffect(() => {
    academicApi.getBoards().then((r) => {
      if (r.data) setBoards(r.data)
    })
    fetchDrafts()
  }, [])

  // Cascade selectors
  useEffect(() => {
    if (!selectedBoard) { setClasses([]); setSelectedClass(""); return }
    academicApi.getClassesByBoard(selectedBoard).then((r) => {
      if (r.data) setClasses(r.data)
    })
  }, [selectedBoard])

  useEffect(() => {
    if (!selectedClass) { setSubjects([]); setSelectedSubject(""); return }
    academicApi.getSubjectsByClass(selectedClass).then((r) => {
      if (r.data) setSubjects(r.data)
    })
  }, [selectedClass])

  const fetchDrafts = useCallback(async () => {
    setLoadingDrafts(true)
    const r = await textbookApi.getDrafts()
    if (r.data) setDrafts(r.data)
    setLoadingDrafts(false)
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f && f.type === "application/pdf") {
      setFile(f)
      setUploadError("")
    } else {
      setUploadError("Please select a PDF file")
      setFile(null)
    }
  }

  const handleUpload = async () => {
    if (!selectedSubject) { setUploadError("Please select a subject"); return }
    if (!file) { setUploadError("Please select a PDF file"); return }

    setUploading(true)
    setUploadError("")
    setUploadMsg("")

    const r = await textbookApi.upload(file, selectedSubject)
    if (r.data) {
      setUploadMsg(`Uploaded! AI is extracting chapters & topics. Draft ID: ${r.data.draftId}`)
      setFile(null)
      const inp = document.getElementById("textbook-file") as HTMLInputElement
      if (inp) inp.value = ""
      // Refresh drafts
      fetchDrafts()
    } else {
      setUploadError(r.error || "Upload failed")
    }
    setUploading(false)
  }

  const handlePublish = async (draftId: string) => {
    if (!confirm("Publish this textbook? This will create chapters, topics, quiz questions, and notes in the database.")) return
    setPublishingId(draftId)
    const r = await textbookApi.publish(draftId)
    if (r.data) {
      alert(`Published! Created ${r.data.totalChapters} chapters, ${r.data.totalTopics} topics, ${r.data.totalMcqs} MCQs.`)
      fetchDrafts()
    } else {
      alert(`Publish failed: ${r.error}`)
    }
    setPublishingId(null)
  }

  const handleDelete = async (draftId: string) => {
    if (!confirm("Delete this draft?")) return
    setDeletingId(draftId)
    await textbookApi.deleteDraft(draftId)
    fetchDrafts()
    setDeletingId(null)
  }

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      processing: "bg-amber-500/20 text-amber-400 border-amber-500/30",
      ready: "bg-green-500/20 text-green-400 border-green-500/30",
      published: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      failed: "bg-red-500/20 text-red-400 border-red-500/30",
    }
    const icons: Record<string, React.ReactNode> = {
      processing: <Loader2 className="w-3 h-3 animate-spin" />,
      ready: <CheckCircle className="w-3 h-3" />,
      published: <Send className="w-3 h-3" />,
      failed: <AlertCircle className="w-3 h-3" />,
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status] || ""}`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Textbook Pipeline</h1>
        <p className="text-foreground/60 mt-1">
          Upload NCERT/ICSE textbooks — AI auto-extracts chapters, topics, notes & MCQs
        </p>
      </div>

      {/* Upload Section */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Textbook PDF
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {uploadMsg && (
            <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-green-400 text-sm">{uploadMsg}</span>
            </div>
          )}
          {uploadError && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="w-4 h-4 text-destructive" />
              <span className="text-destructive text-sm">{uploadError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value)}
              className="px-3 py-2 bg-input border border-border rounded-lg text-foreground"
            >
              <option value="">Select Board</option>
              {boards.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              disabled={!selectedBoard}
              className="px-3 py-2 bg-input border border-border rounded-lg text-foreground disabled:opacity-50"
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              disabled={!selectedClass}
              className="px-3 py-2 bg-input border border-border rounded-lg text-foreground disabled:opacity-50"
            >
              <option value="">Select Subject *</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {/* File drop zone */}
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
            <input
              id="textbook-file"
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="textbook-file" className="cursor-pointer">
              {file ? (
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-8 h-8 text-primary" />
                  <div className="text-left">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-foreground/60">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload className="w-10 h-10 mx-auto text-foreground/40 mb-2" />
                  <p className="text-foreground/60">Click to select a textbook PDF</p>
                </div>
              )}
            </label>
          </div>

          <Button onClick={handleUpload} disabled={uploading || !selectedSubject || !file} className="w-full">
            {uploading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Uploading & Starting AI Extraction...</>
            ) : (
              <><Upload className="w-4 h-4 mr-2" /> Upload & Extract</>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Drafts List */}
      <Card className="bg-card border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Extraction Drafts
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={fetchDrafts}>
              <RefreshCw className="w-4 h-4 mr-1" /> Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loadingDrafts ? (
            <div className="flex items-center justify-center py-8 text-foreground/60">
              <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading drafts...
            </div>
          ) : drafts.length === 0 ? (
            <div className="text-center py-8 text-foreground/60">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No drafts yet. Upload a textbook to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="flex items-center justify-between p-4 bg-background/50 border border-border rounded-lg"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <FileText className="w-8 h-8 text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium truncate">{draft.fileName}</p>
                      <div className="flex items-center gap-3 text-sm text-foreground/60 mt-0.5">
                        <span>{draft.subjectName}</span>
                        {draft.chapterCount > 0 && (
                          <span>{draft.chapterCount} chapters</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(draft.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      {draft.errorMessage && (
                        <p className="text-xs text-red-400 mt-1">{draft.errorMessage}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    {statusBadge(draft.status)}

                    {draft.status === "ready" && (
                      <>
                        <Link href={`/admin/textbook/${draft.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-3.5 h-3.5 mr-1" /> Review
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          onClick={() => handlePublish(draft.id)}
                          disabled={publishingId === draft.id}
                        >
                          {publishingId === draft.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <><Send className="w-3.5 h-3.5 mr-1" /> Publish</>
                          )}
                        </Button>
                      </>
                    )}

                    {draft.status === "processing" && (
                      <Button variant="ghost" size="sm" onClick={fetchDrafts}>
                        <RefreshCw className="w-3.5 h-3.5" />
                      </Button>
                    )}

                    {draft.status !== "published" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(draft.id)}
                        disabled={deletingId === draft.id}
                      >
                        {deletingId === draft.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
