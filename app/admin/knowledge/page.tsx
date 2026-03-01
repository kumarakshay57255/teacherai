"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { adminApi, academicApi, Board, Class, Subject, Topic, SubTopic } from "@/lib/api"
import { Upload, FileText, CheckCircle, AlertCircle } from "lucide-react"

type DocumentType = "SYLLABUS" | "CHAPTER"

export default function KnowledgePage() {
  // Academic data
  const [boards, setBoards] = useState<Board[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])

  // Selected values
  const [selectedBoard, setSelectedBoard] = useState("")
  const [selectedClass, setSelectedClass] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("")
  const [selectedSubTopic, setSelectedSubTopic] = useState("")
  const [documentType, setDocumentType] = useState<DocumentType>("SYLLABUS")
  const [file, setFile] = useState<File | null>(null)

  // UI state
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  // Fetch boards on mount
  useEffect(() => {
    const fetchBoards = async () => {
      const response = await academicApi.getBoards()
      if (response.data) {
        setBoards(response.data)
      }
      setLoadingData(false)
    }
    fetchBoards()
  }, [])

  // Fetch classes when board changes
  useEffect(() => {
    if (!selectedBoard) {
      setClasses([])
      setSelectedClass("")
      return
    }
    const fetchClasses = async () => {
      const response = await academicApi.getClassesByBoard(selectedBoard)
      if (response.data) {
        setClasses(response.data)
      }
    }
    fetchClasses()
  }, [selectedBoard])

  // Fetch subjects when class changes
  useEffect(() => {
    if (!selectedClass) {
      setSubjects([])
      setSelectedSubject("")
      return
    }
    const fetchSubjects = async () => {
      const response = await academicApi.getSubjectsByClass(selectedClass)
      if (response.data) {
        setSubjects(response.data)
      }
    }
    fetchSubjects()
  }, [selectedClass])

  // Fetch topics when subject changes
  useEffect(() => {
    if (!selectedSubject) {
      setTopics([])
      setSelectedTopic("")
      return
    }
    const fetchTopics = async () => {
      const response = await academicApi.getTopicsBySubject(selectedSubject)
      if (response.data) {
        setTopics(response.data)
      }
    }
    fetchTopics()
  }, [selectedSubject])

  // Fetch subtopics when topic changes
  useEffect(() => {
    if (!selectedTopic) {
      setSubTopics([])
      setSelectedSubTopic("")
      return
    }
    const fetchSubTopics = async () => {
      const response = await academicApi.getSubTopicsByTopic(selectedTopic)
      if (response.data) {
        setSubTopics(response.data)
      }
    }
    fetchSubTopics()
  }, [selectedTopic])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      if (selectedFile.type !== "application/pdf") {
        setError("Please select a PDF file")
        setFile(null)
        return
      }
      setFile(selectedFile)
      setError("")
    }
  }

  const handleUpload = async () => {
    if (!selectedSubject) {
      setError("Please select a subject")
      return
    }
    if (!file) {
      setError("Please select a file")
      return
    }

    setLoading(true)
    setError("")
    setSuccess("")

    const uploadFn = documentType === "SYLLABUS"
      ? adminApi.uploadSyllabus
      : adminApi.uploadChapter

    const response = await uploadFn(
      file,
      selectedSubject,
      selectedTopic || undefined,
      selectedSubTopic || undefined
    )

    if (response.data) {
      setSuccess(`${documentType === "SYLLABUS" ? "Syllabus" : "Chapter"} uploaded successfully!`)
      // Reset form
      setFile(null)
      const fileInput = document.getElementById("file-input") as HTMLInputElement
      if (fileInput) fileInput.value = ""
    } else {
      setError(response.error || "Upload failed")
    }

    setLoading(false)
  }

  const resetForm = () => {
    setSelectedBoard("")
    setSelectedClass("")
    setSelectedSubject("")
    setSelectedTopic("")
    setSelectedSubTopic("")
    setDocumentType("SYLLABUS")
    setFile(null)
    setSuccess("")
    setError("")
    const fileInput = document.getElementById("file-input") as HTMLInputElement
    if (fileInput) fileInput.value = ""
  }

  if (loadingData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-foreground/60">Loading...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Knowledge Base</h1>
        <p className="text-foreground/60 mt-1">Upload syllabus and chapter documents for AI learning</p>
      </div>

      {/* Upload Card */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            Upload Document
          </CardTitle>
          <CardDescription>
            Upload PDF documents to enhance the AI tutor&apos;s knowledge base
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Success Message */}
          {success && (
            <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-green-500">{success}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <span className="text-destructive">{error}</span>
            </div>
          )}

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Board Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">Board</label>
              <select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select Board</option>
                {boards.map((board) => (
                  <option key={board.id} value={board.id}>
                    {board.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Class Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={!selectedBoard}
              >
                <option value="">Select Class</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject Selection (Required) */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Subject <span className="text-destructive">*</span>
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={!selectedClass}
              >
                <option value="">Select Subject</option>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Topic Selection (Optional) */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Topic <span className="text-foreground/40">(optional)</span>
              </label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={!selectedSubject}
              >
                <option value="">Select Topic (optional)</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SubTopic Selection (Optional) */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Sub-Topic <span className="text-foreground/40">(optional)</span>
              </label>
              <select
                value={selectedSubTopic}
                onChange={(e) => setSelectedSubTopic(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                disabled={!selectedTopic}
              >
                <option value="">Select Sub-Topic (optional)</option>
                {subTopics.map((subTopic) => (
                  <option key={subTopic.id} value={subTopic.id}>
                    {subTopic.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Document Type */}
            <div>
              <label className="block text-sm font-medium mb-2">Document Type</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="documentType"
                    value="SYLLABUS"
                    checked={documentType === "SYLLABUS"}
                    onChange={() => setDocumentType("SYLLABUS")}
                    className="w-4 h-4 text-primary"
                  />
                  <span>Syllabus</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="documentType"
                    value="CHAPTER"
                    checked={documentType === "CHAPTER"}
                    onChange={() => setDocumentType("CHAPTER")}
                    className="w-4 h-4 text-primary"
                  />
                  <span>Chapter</span>
                </label>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-2">
              PDF File <span className="text-destructive">*</span>
            </label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors">
              <input
                id="file-input"
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <label htmlFor="file-input" className="cursor-pointer">
                {file ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="w-8 h-8 text-primary" />
                    <div>
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="text-sm text-foreground/60">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 mx-auto text-foreground/40 mb-2" />
                    <p className="text-foreground/60">Click to select a PDF file</p>
                    <p className="text-sm text-foreground/40 mt-1">PDF files only</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <Button
              onClick={handleUpload}
              disabled={loading || !selectedSubject || !file}
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Document
                </>
              )}
            </Button>
            <Button variant="outline" onClick={resetForm}>
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
