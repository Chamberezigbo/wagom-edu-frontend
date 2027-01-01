import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getAdminToken } from "../../../../../cms/admin_token";
import type {
  Course,
  GradingScale,
  Lecturer,
  Level,
  Offering,
  Applicant,
  Programme,
  ProgrammeSummary,
  SheetGroup,
  Submission,
  StudentRow,
  Session,
} from "../academics.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}
const unwrap = <T,>(r: ApiResponse<T>) => r.data;
type Body = Record<string, unknown>;

export const academicsApi = createApi({
  reducerPath: "academicsApi",
  baseQuery: fetchBaseQuery({
    baseUrl: `${import.meta.env.VITE_API_BASE_URL}/admin/academics`,
    prepareHeaders: (headers) => {
      const token = getAdminToken();
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Results", "Students", "Programmes", "Programme", "Courses", "Sessions", "Offerings", "Lecturers", "Scales"],
  endpoints: (b) => ({
    getAwards: b.query<string[], void>({ query: () => "/awards", transformResponse: unwrap<string[]> }),

    getScales: b.query<GradingScale[], void>({
      query: () => "/grading-scales",
      transformResponse: unwrap<GradingScale[]>,
      providesTags: ["Scales"],
    }),
    saveScale: b.mutation<GradingScale, { id?: string } & Body>({
      query: ({ id, ...body }) => ({ url: id ? `/grading-scales/${id}` : "/grading-scales", method: id ? "PUT" : "POST", body }),
      invalidatesTags: ["Scales", "Programmes"],
    }),
    deleteScale: b.mutation<void, string>({
      query: (id) => ({ url: `/grading-scales/${id}`, method: "DELETE" }),
      invalidatesTags: ["Scales", "Programmes"],
    }),

    getCourses: b.query<Course[], void>({
      query: () => "/courses",
      transformResponse: unwrap<Course[]>,
      providesTags: ["Courses"],
    }),
    saveCourse: b.mutation<Course, { id?: string } & Body>({
      query: ({ id, ...body }) => ({ url: id ? `/courses/${id}` : "/courses", method: id ? "PUT" : "POST", body }),
      invalidatesTags: ["Courses", "Programme", "Offerings"],
    }),
    deleteCourse: b.mutation<void, string>({
      query: (id) => ({ url: `/courses/${id}`, method: "DELETE" }),
      invalidatesTags: ["Courses"],
    }),

    getProgrammes: b.query<ProgrammeSummary[], void>({
      query: () => "/programmes",
      transformResponse: unwrap<ProgrammeSummary[]>,
      providesTags: ["Programmes"],
    }),
    getProgramme: b.query<Programme, string>({
      query: (id) => `/programmes/${id}`,
      transformResponse: unwrap<Programme>,
      providesTags: (_r, _e, id) => [{ type: "Programme", id }],
    }),
    saveProgramme: b.mutation<Programme, { id?: string } & Body>({
      query: ({ id, ...body }) => ({ url: id ? `/programmes/${id}` : "/programmes", method: id ? "PUT" : "POST", body }),
      transformResponse: unwrap<Programme>,
      invalidatesTags: (_r, _e, a) => ["Programmes", ...(a.id ? [{ type: "Programme" as const, id: a.id }] : [])],
    }),
    saveStructure: b.mutation<Programme, { id: string; levels: Level[] }>({
      query: ({ id, levels }) => ({ url: `/programmes/${id}/structure`, method: "PUT", body: { levels } }),
      transformResponse: unwrap<Programme>,
      invalidatesTags: (_r, _e, a) => ["Programmes", { type: "Programme", id: a.id }],
    }),
    deleteProgramme: b.mutation<void, string>({
      query: (id) => ({ url: `/programmes/${id}`, method: "DELETE" }),
      invalidatesTags: ["Programmes"],
    }),

    getSessions: b.query<Session[], void>({
      query: () => "/sessions",
      transformResponse: unwrap<Session[]>,
      providesTags: ["Sessions"],
    }),
    createSession: b.mutation<Session, Body>({
      query: (body) => ({ url: "/sessions", method: "POST", body }),
      invalidatesTags: ["Sessions"],
    }),
    deleteSession: b.mutation<void, string>({
      query: (id) => ({ url: `/sessions/${id}`, method: "DELETE" }),
      invalidatesTags: ["Sessions"],
    }),
    setCurrentSemester: b.mutation<void, string>({
      query: (id) => ({ url: `/semesters/${id}/current`, method: "POST" }),
      invalidatesTags: ["Sessions"],
    }),

    getOfferings: b.query<Offering[], string>({
      query: (semesterId) => `/semesters/${semesterId}/offerings`,
      transformResponse: unwrap<Offering[]>,
      providesTags: ["Offerings"],
    }),
    generateOfferings: b.mutation<{ created: number; total: number }, string>({
      query: (semesterId) => ({ url: `/semesters/${semesterId}/generate-offerings`, method: "POST" }),
      transformResponse: unwrap<{ created: number; total: number }>,
      invalidatesTags: ["Offerings", "Lecturers"],
    }),
    addOffering: b.mutation<Offering, { semesterId: string; courseId: string }>({
      query: ({ semesterId, courseId }) => ({ url: `/semesters/${semesterId}/offerings`, method: "POST", body: { courseId } }),
      invalidatesTags: ["Offerings", "Lecturers"],
    }),
    assignLecturer: b.mutation<Offering, { id: string; lecturerId: string | null }>({
      query: ({ id, lecturerId }) => ({ url: `/offerings/${id}`, method: "PUT", body: { lecturerId } }),
      invalidatesTags: ["Offerings", "Lecturers"],
    }),
    deleteOffering: b.mutation<void, string>({
      query: (id) => ({ url: `/offerings/${id}`, method: "DELETE" }),
      invalidatesTags: ["Offerings", "Lecturers"],
    }),

    getApplicants: b.query<Applicant[], void>({
      query: () => "/applicants",
      transformResponse: unwrap<Applicant[]>,
      providesTags: ["Students"],
    }),
    getStudents: b.query<StudentRow[], { search?: string; programmeId?: string; status?: string }>({
      query: (params) => ({ url: "/students", params }),
      transformResponse: unwrap<StudentRow[]>,
      providesTags: ["Students"],
    }),
    enrolStudent: b.mutation<{ student: StudentRow; password: string }, { admissionId: string; programmeId: string }>({
      query: (body) => ({ url: "/students", method: "POST", body }),
      transformResponse: unwrap<{ student: StudentRow; password: string }>,
      invalidatesTags: ["Students"],
    }),
    updateStudent: b.mutation<StudentRow, { id: string } & Body>({
      query: ({ id, ...body }) => ({ url: `/students/${id}`, method: "PUT", body }),
      invalidatesTags: ["Students"],
    }),
    resetStudentPassword: b.mutation<{ password: string }, string>({
      query: (id) => ({ url: `/students/${id}/reset-password`, method: "POST" }),
      transformResponse: unwrap<{ password: string }>,
    }),

    getSubmissions: b.query<Submission[], boolean>({
      query: (all) => ({ url: "/results", params: all ? { all: "true" } : {} }),
      transformResponse: unwrap<Submission[]>,
      providesTags: ["Results"],
    }),
    getAdminSheet: b.query<SheetGroup[], string>({
      query: (id) => `/offerings/${id}/results`,
      transformResponse: unwrap<SheetGroup[]>,
      providesTags: ["Results"],
    }),
    approveResults: b.mutation<{ approved: number }, string>({
      query: (id) => ({ url: `/offerings/${id}/results/approve`, method: "POST" }),
      invalidatesTags: ["Results"],
    }),
    returnResults: b.mutation<{ returned: number }, { id: string; note: string }>({
      query: ({ id, note }) => ({ url: `/offerings/${id}/results/return`, method: "POST", body: { note } }),
      invalidatesTags: ["Results"],
    }),

    getLecturers: b.query<Lecturer[], void>({
      query: () => "/lecturers",
      transformResponse: unwrap<Lecturer[]>,
      providesTags: ["Lecturers"],
    }),
    saveLecturer: b.mutation<Lecturer, { id?: string } & Body>({
      query: ({ id, ...body }) => ({ url: id ? `/lecturers/${id}` : "/lecturers", method: id ? "PUT" : "POST", body }),
      invalidatesTags: ["Lecturers", "Offerings"],
    }),
    deleteLecturer: b.mutation<void, string>({
      query: (id) => ({ url: `/lecturers/${id}`, method: "DELETE" }),
      invalidatesTags: ["Lecturers", "Offerings"],
    }),
  }),
});

export const {
  useGetAwardsQuery,
  useGetScalesQuery,
  useSaveScaleMutation,
  useDeleteScaleMutation,
  useGetCoursesQuery,
  useSaveCourseMutation,
  useDeleteCourseMutation,
  useGetProgrammesQuery,
  useGetProgrammeQuery,
  useSaveProgrammeMutation,
  useSaveStructureMutation,
  useDeleteProgrammeMutation,
  useGetSessionsQuery,
  useCreateSessionMutation,
  useDeleteSessionMutation,
  useSetCurrentSemesterMutation,
  useGetOfferingsQuery,
  useGenerateOfferingsMutation,
  useAddOfferingMutation,
  useAssignLecturerMutation,
  useDeleteOfferingMutation,
  useGetApplicantsQuery,
  useGetStudentsQuery,
  useEnrolStudentMutation,
  useUpdateStudentMutation,
  useResetStudentPasswordMutation,
  useGetSubmissionsQuery,
  useGetAdminSheetQuery,
  useApproveResultsMutation,
  useReturnResultsMutation,
  useGetLecturersQuery,
  useSaveLecturerMutation,
  useDeleteLecturerMutation,
} = academicsApi;
