const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000/api"

interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  status: number
}

// Get auth token from localStorage
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

// Get admin token from localStorage
function getAdminToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("adminToken")
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth = false
): Promise<ApiResponse<T>> {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    }

    if (requiresAuth) {
      const token = getAuthToken()
      if (!token) {
        return {
          error: "Authentication required",
          status: 401,
        }
      }
      headers["Authorization"] = `Bearer ${token}`
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        error: data?.message || `Request failed with status ${response.status}`,
        status: response.status,
      }
    }

    return { data, status: response.status }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    }
  }
}

// Public API helpers (no auth required)
export async function get<T>(endpoint: string): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { method: "GET" })
}

export async function post<T>(
  endpoint: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return request<T>(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
  })
}

// Authenticated API helpers
export async function authGet<T>(endpoint: string): Promise<ApiResponse<T>> {
  return request<T>(endpoint, { method: "GET" }, true)
}

export async function authPost<T>(
  endpoint: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return request<T>(
    endpoint,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
    true
  )
}

export async function authPut<T>(
  endpoint: string,
  body: unknown
): Promise<ApiResponse<T>> {
  return request<T>(
    endpoint,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
    true
  )
}

// Admin authenticated request helper
async function adminRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  try {
    const token = getAdminToken()
    if (!token) {
      return {
        error: "Admin authentication required",
        status: 401,
      }
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers as Record<string, string>),
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        error: data?.message || `Request failed with status ${response.status}`,
        status: response.status,
      }
    }

    return { data, status: response.status }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    }
  }
}

// Admin API helpers
export async function adminGet<T>(endpoint: string): Promise<ApiResponse<T>> {
  return adminRequest<T>(endpoint, { method: "GET" })
}

export async function adminPut<T>(
  endpoint: string,
  body?: unknown
): Promise<ApiResponse<T>> {
  return adminRequest<T>(endpoint, {
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
  })
}

export async function adminPost<T>(
  endpoint: string,
  body?: unknown
): Promise<ApiResponse<T>> {
  return adminRequest<T>(endpoint, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  })
}

export async function adminDelete<T>(endpoint: string): Promise<ApiResponse<T>> {
  return adminRequest<T>(endpoint, { method: "DELETE" })
}

// Admin file upload helper (multipart/form-data)
async function adminUpload<T>(
  endpoint: string,
  formData: FormData
): Promise<ApiResponse<T>> {
  try {
    const token = getAdminToken()
    if (!token) {
      return {
        error: "Admin authentication required",
        status: 401,
      }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        error: data?.message || `Request failed with status ${response.status}`,
        status: response.status,
      }
    }

    return { data, status: response.status }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    }
  }
}

// Authenticated file upload helper (multipart/form-data)
async function authUpload<T>(
  endpoint: string,
  formData: FormData
): Promise<ApiResponse<T>> {
  try {
    const token = getAuthToken()
    if (!token) {
      return {
        error: "Authentication required",
        status: 401,
      }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      return {
        error: data?.message || `Request failed with status ${response.status}`,
        status: response.status,
      }
    }

    return { data, status: response.status }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Network error",
      status: 0,
    }
  }
}

// ==================== TYPES ====================

// User types
export interface User {
  id: string
  name: string
  age?: number
  email?: string
  mobile?: string
  boardId?: string
  classId?: string
  isVerified?: boolean
  createdAt?: string
  updatedAt?: string
}

// Auth types
export interface LoginOtpResponse {
  message: string
}

export interface VerifyOtpResponse {
  token: string
  user: User
}

export interface RegisterResponse {
  message: string
  userId: string
}

// Academic types
export interface Board {
  id: string
  name: string
}

export interface Class {
  id: string
  name: string
  boardId: string
}

export interface Subject {
  id: string
  name: string
  classId: string
}

export interface Topic {
  id: string
  name: string
  subjectId: string
}

export interface SubTopic {
  id: string
  name: string
  topicId: string
}

// Roadmap types
export interface Chapter {
  id: string
  name: string
  subjectId: string
  order: number
  description?: string
  topics: TopicWithProgress[]
}

export interface TopicWithProgress {
  id: string
  name: string
  chapterId: string
  order: number
  lessonCount: number
  mcqCount: number
  videoUrl?: string
  progress: TopicProgress
}

export interface TopicProgress {
  learnDone: boolean
  quizBestScore: number
  quizTotalQuestions: number
  notesViewed: boolean
  videoWatched: boolean
  xpEarned: number
}

export interface RoadmapData {
  subjectId: string
  subjectName: string
  chapters: Chapter[]
}

export interface GamificationStats {
  totalXp: number
  todayXp: number
  dailyGoal: number
  streak: number
  weeklyXp: number[]
  achievements: Achievement[]
}

export interface Achievement {
  id: string
  name: string
  icon: string
  description: string
  current: number
  target: number
  unlocked: boolean
}

export interface OverallProgress {
  totalTopics: number
  learnCompleted: number
  quizCompleted: number
  notesCompleted: number
  videoCompleted: number
}

// Tutor types
export interface TutorSession {
  id: string
  userId: string
  subjectId: string
  topicId: string
  teacherName?: string
  teachingStyle?: string
  createdAt: string
}

export interface TutorMessage {
  id: string
  sessionId: string
  role: "user" | "assistant"
  content: string
  createdAt: string
}

export interface SendMessageResponse {
  userMessage: TutorMessage
  tutorMessage: TutorMessage
  visual?: unknown
  avatarVideo?: string | null
  spokenSummary?: string | null
}

// User profile update types
export interface UpdateProfileResponse {
  message: string
  user: User
}

// ==================== API FUNCTIONS ====================

// Auth API functions
export const authApi = {
  loginOtp: (mobile: string) =>
    post<LoginOtpResponse>("/auth/login-otp", { mobile }),

  verifyOtp: (mobile: string, otp: string) =>
    post<VerifyOtpResponse>("/auth/verify-otp", { mobile, otp }),

  register: (data: {
    name: string
    age: number
    mobile: string
    email?: string
    password: string
    board_id: string
    class_id: string
  }) => post<RegisterResponse>("/auth/register", data),

  // Get current user (authenticated)
  me: () => authGet<User>("/auth/me"),
}

// Academic API functions (public - no auth required)
export const academicApi = {
  getBoards: () => get<Board[]>("/academic/boards"),

  getClassesByBoard: (boardId: string) =>
    get<Class[]>(`/academic/classes/${boardId}`),

  getSubjectsByClass: (classId: string) =>
    get<Subject[]>(`/academic/subjects/${classId}`),

  getTopicsBySubject: (subjectId: string) =>
    get<Topic[]>(`/academic/topics/${subjectId}`),

  getSubTopicsByTopic: (topicId: string) =>
    get<SubTopic[]>(`/academic/subtopics/${topicId}`),
}

// User API functions (authenticated)
export const userApi = {
  getProfile: () => authGet<User>("/user/me"),

  updateProfile: (data: { board_id?: string; class_id?: string; language?: string }) =>
    authPut<UpdateProfileResponse>("/user/me", data),
}

// Tutor API functions (authenticated)
export const tutorApi = {
  // Create a new tutoring session
  createSession: (data: { subjectId: string; topicId: string; teacherName?: string; teachingStyle?: string; teacherPersonality?: string; teacherGender?: string; language?: string }) =>
    authPost<TutorSession>("/tutor/session", data),

  // Get all sessions for the current user
  getSessions: () => authGet<TutorSession[]>("/tutor/sessions"),

  // Get messages for a specific session
  getMessages: (sessionId: string) =>
    authGet<TutorMessage[]>(`/tutor/messages/${sessionId}`),

  // Send a message and get AI response
  sendMessage: (data: { sessionId: string; content: string }) =>
    authPost<SendMessageResponse>("/tutor/message", data),
}

// ==================== ROADMAP & PROGRESS API ====================

export const progressApi = {
  getRoadmap: (subjectId: string) =>
    authGet<RoadmapData>(`/progress/roadmap/${subjectId}`),

  updateActivity: (topicId: string, activity: "learn" | "quiz" | "notes" | "video", data?: Record<string, unknown>) =>
    authPost<{ message: string; xpEarned: number }>(`/progress/activity`, { topicId, activity, ...data }),

  getStats: () =>
    authGet<GamificationStats>("/progress/stats"),

  getOverallProgress: (subjectId: string) =>
    authGet<OverallProgress>(`/progress/overall/${subjectId}`),
}

// Quiz API
export interface QuizQuestion {
  id: string
  question: string
  options: { key: string; text: string }[]
}

export interface QuizResult {
  questionId: string
  selectedOption: string
  correctOption: string
  isCorrect: boolean
  explanation?: string
}

export interface QuizSubmitResponse {
  score: number
  total: number
  results: QuizResult[]
}

export const quizApi = {
  getQuestions: (topicId: string) =>
    authGet<QuizQuestion[]>(`/progress/quiz/${topicId}`),

  submitQuiz: (topicId: string, answers: { questionId: string; selectedOption: string }[]) =>
    authPost<QuizSubmitResponse>("/progress/quiz/submit", { topicId, answers }),
}

// Notes API
export const notesApi = {
  getNotes: (topicId: string) =>
    authGet<{ content: string }>(`/progress/notes/${topicId}`),
}

// ==================== ADMIN TYPES ====================

export interface AdminUser {
  id: string
  name: string
  email: string
  role: string
}

export interface AdminLoginResponse {
  token: string
  user: AdminUser
}

export interface AdminStudentUser {
  id: string
  name: string
  age: number
  email: string | null
  mobile: string | null
  boardId: string | null
  classId: string | null
  boardName: string | null
  className: string | null
  role: string
  isActive: boolean
  isVerified: boolean
  createdAt: string
}

export interface AdminActionResponse {
  message: string
}

// Knowledge document types
export interface KnowledgeUploadResponse {
  message: string
  documentId: string
}

// Voice types
export interface SpeechToTextResponse {
  text: string
}

export interface TextToSpeechResponse {
  audioUrl: string
}

// ==================== ADMIN API FUNCTIONS ====================

// Admin subject with counts
export interface AdminSubject {
  id: string
  name: string
  classId: string
  _count: { chapters: number; topics: number }
}

// Admin chapter with topics
export interface AdminChapter {
  id: string
  name: string
  subjectId: string
  order: number
  description: string | null
  boardVariant: string
  topics: AdminTopic[]
}

export interface AdminTopic {
  id: string
  name: string
  subjectId: string
  chapterId: string | null
  order: number
  boardVariant: string
  _count: { quizQuestions: number }
  topicNotes: { id: string } | null
}

export interface AdminQuizQuestion {
  id: string
  topicId: string
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctOption: string
  explanation: string | null
}

export interface GenerateQuizResponse {
  count: number
  questions: AdminQuizQuestion[]
}

export interface TopicNotesData {
  id?: string
  topicId: string
  content: string
}

export const adminApi = {
  // Admin login (email + password)
  login: (email: string, password: string) =>
    post<AdminLoginResponse>("/admin/login", { email, password }),

  // Get all users (requires admin auth)
  getUsers: () => adminGet<AdminStudentUser[]>("/admin/users"),

  // Get user by ID (requires admin auth)
  getUserById: (userId: string) =>
    adminGet<AdminStudentUser>(`/admin/users/${userId}`),

  // Deactivate a user
  deactivateUser: (userId: string) =>
    adminPut<AdminActionResponse>(`/admin/users/${userId}/deactivate`),

  // Activate a user
  activateUser: (userId: string) =>
    adminPut<AdminActionResponse>(`/admin/users/${userId}/activate`),

  // Subject CRUD
  getSubjectsByClass: (classId: string) =>
    adminGet<AdminSubject[]>(`/admin/subjects/${classId}`),

  createSubject: (data: { name: string; classId: string }) =>
    adminPost<AdminSubject>("/admin/subjects", data),

  updateSubject: (id: string, data: { name: string }) =>
    adminPut<AdminSubject>(`/admin/subjects/${id}`, data),

  deleteSubject: (id: string) =>
    adminDelete<AdminActionResponse>(`/admin/subjects/${id}`),

  // Chapter CRUD
  getChaptersBySubject: (subjectId: string) =>
    adminGet<AdminChapter[]>(`/admin/chapters/${subjectId}`),

  createChapter: (data: { name: string; subjectId: string; order?: number; description?: string; boardVariant?: string }) =>
    adminPost<AdminChapter>("/admin/chapters", data),

  updateChapter: (id: string, data: { name?: string; order?: number; description?: string; boardVariant?: string }) =>
    adminPut<AdminChapter>(`/admin/chapters/${id}`, data),

  deleteChapter: (id: string) =>
    adminDelete<AdminActionResponse>(`/admin/chapters/${id}`),

  // Topic CRUD
  createTopic: (data: { name: string; subjectId: string; chapterId?: string; order?: number; boardVariant?: string }) =>
    adminPost<AdminTopic>("/admin/topics", data),

  updateTopic: (id: string, data: { name?: string; order?: number; chapterId?: string; boardVariant?: string }) =>
    adminPut<AdminTopic>(`/admin/topics/${id}`, data),

  deleteTopic: (id: string) =>
    adminDelete<AdminActionResponse>(`/admin/topics/${id}`),

  // Quiz CRUD
  getQuizByTopic: (topicId: string) =>
    adminGet<AdminQuizQuestion[]>(`/admin/quiz/${topicId}`),

  createQuizQuestion: (data: Omit<AdminQuizQuestion, "id">) =>
    adminPost<AdminQuizQuestion>("/admin/quiz", data),

  updateQuizQuestion: (id: string, data: Partial<AdminQuizQuestion>) =>
    adminPut<AdminQuizQuestion>(`/admin/quiz/${id}`, data),

  deleteQuizQuestion: (id: string) =>
    adminDelete<AdminActionResponse>(`/admin/quiz/${id}`),

  generateQuiz: (topicId: string) =>
    adminPost<GenerateQuizResponse>("/admin/quiz/generate", { topicId }),

  // Notes
  getTopicNotes: (topicId: string) =>
    adminGet<TopicNotesData>(`/admin/notes/${topicId}`),

  saveTopicNotes: (topicId: string, content: string) =>
    adminPost<TopicNotesData>(`/admin/notes/${topicId}`, { content }),

  generateNotes: (topicId: string) =>
    adminPost<TopicNotesData>("/admin/notes/generate", { topicId }),

  // Upload syllabus PDF
  uploadSyllabus: (
    file: File,
    subjectId: string,
    topicId?: string,
    subTopicId?: string
  ) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("subjectId", subjectId)
    if (topicId) formData.append("topicId", topicId)
    if (subTopicId) formData.append("subTopicId", subTopicId)
    return adminUpload<KnowledgeUploadResponse>("/admin/syllabus/upload", formData)
  },

  // Upload chapter PDF
  uploadChapter: (
    file: File,
    subjectId: string,
    topicId?: string,
    subTopicId?: string
  ) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("subjectId", subjectId)
    if (topicId) formData.append("topicId", topicId)
    if (subTopicId) formData.append("subTopicId", subTopicId)
    return adminUpload<KnowledgeUploadResponse>("/admin/chapter/upload", formData)
  },
}

// ==================== TEXTBOOK PIPELINE API ====================

export interface TextbookDraftSummary {
  id: string
  subjectId: string
  subjectName: string
  fileName: string
  status: "processing" | "ready" | "published" | "failed"
  errorMessage?: string
  pageCount: number
  chapterCount: number
  createdAt: string
  updatedAt: string
}

export interface ExtractedMcq {
  question: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctOption: string
  explanation?: string
}

export interface ExtractedTopic {
  name: string
  order: number
  notes: string
  mcqs: ExtractedMcq[]
}

export interface ExtractedChapter {
  name: string
  order: number
  description?: string
  topics: ExtractedTopic[]
}

export interface ExtractedData {
  chapters: ExtractedChapter[]
}

export interface TextbookDraftFull {
  id: string
  subjectId: string
  fileName: string
  status: string
  extractedData: ExtractedData | null
  errorMessage?: string
  pageCount: number
  createdAt: string
  updatedAt: string
  subject: { name: string; classId: string }
}

export interface PublishResult {
  message: string
  totalChapters: number
  totalTopics: number
  totalMcqs: number
}

export const textbookApi = {
  // Upload textbook PDF
  upload: (file: File, subjectId: string) => {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("subjectId", subjectId)
    return adminUpload<{ message: string; draftId: string; status: string }>("/textbook/upload", formData)
  },

  // Get all drafts
  getDrafts: (subjectId?: string) =>
    adminGet<TextbookDraftSummary[]>(`/textbook/drafts${subjectId ? `?subjectId=${subjectId}` : ""}`),

  // Get single draft with full extracted data
  getDraft: (draftId: string) =>
    adminGet<TextbookDraftFull>(`/textbook/draft/${draftId}`),

  // Update draft extracted data
  updateDraft: (draftId: string, extractedData: ExtractedData) =>
    adminPut<{ message: string }>(`/textbook/draft/${draftId}`, { extractedData }),

  // Publish draft
  publish: (draftId: string) =>
    adminPost<PublishResult>(`/textbook/draft/${draftId}/publish`),

  // Delete draft
  deleteDraft: (draftId: string) =>
    adminDelete<{ message: string }>(`/textbook/draft/${draftId}`),
}

// ==================== VOICE API FUNCTIONS ====================

export const voiceApi = {
  // Speech to text (audio file upload)
  speechToText: (audioFile: File) => {
    const formData = new FormData()
    formData.append("file", audioFile)
    return authUpload<SpeechToTextResponse>("/voice/stt", formData)
  },

  // Text to speech (returns audio URL)
  textToSpeech: (text: string) =>
    authPost<TextToSpeechResponse>("/voice/tts", { text }),
}
