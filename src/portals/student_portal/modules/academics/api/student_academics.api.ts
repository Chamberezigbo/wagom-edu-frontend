import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { getSecureItem } from "../../../../../utils/secureStorage";
import { logout } from "../../../../../auth/slice/auth.slice";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}
const unwrap = <T,>(r: ApiResponse<T>) => r.data;

export interface RegistrationCourse {
  offeringId: string;
  course: { id: string; code: string; title: string; creditUnits: number };
  lecturer: { name: string; title: string | null } | null;
  type: "core" | "elective" | "carryover";
  registered: boolean;
  missing: string[];
}
export interface Registration {
  semester: { id: string; name: string; number: number; session: { name: string } } | null;
  courses: RegistrationCourse[];
  totalUnits: number;
}
export interface StudentProfile {
  matricNo: string;
  status: string;
  admission: { firstname: string; surname: string; email: string };
  programme: { code: string; name: string; award: string };
  level: { name: string };
  currentSemester: { name: string; session: { name: string } } | null;
}
export interface ResultCourse {
  code: string;
  title: string;
  units: number;
  total: number;
  grade: string;
  points: number;
  passed: boolean;
}
export interface AcademicRecord {
  semesters: { session: string; semester: string; courses: ResultCourse[]; units: number; gpa: number }[];
  cgpa: number;
  unitsPassed: number;
  unitsAttempted: number;
  carryover: { courseId: string; code: string; title: string; units: number }[];
}
export interface MyCourse {
  offeringId: string;
  course: { code: string; title: string; creditUnits: number };
  lecturer: { name: string; title: string | null } | null;
  semester: { name: string; current: boolean; session: { name: string } };
  _count: { materials: number };
}
export interface CourseDetail {
  overview: string | null;
  course: { code: string; title: string; description: string | null; creditUnits: number };
  lecturer: { name: string; title: string | null } | null;
  semester: { name: string; session: { name: string } };
  weeks: { number: number; topic: string; details: string | null }[];
  materials: { id: string; title: string; url: string; kind: string; weekNumber: number | null }[];
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${import.meta.env.VITE_API_BASE_URL}/students/academics`,
  prepareHeaders: (headers) => {
    const token = getSecureItem("token");
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// An expired token, or a suspended account, logs the student out.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  if (result.error?.status === 401) api.dispatch(logout());
  return result;
};

export const studentAcademicsApi = createApi({
  reducerPath: "studentAcademicsApi",
  baseQuery,
  tagTypes: ["Registration", "Courses"],
  endpoints: (b) => ({
    getProfile: b.query<StudentProfile, void>({ query: () => "/profile", transformResponse: unwrap<StudentProfile> }),
    getRegistration: b.query<Registration, void>({
      query: () => "/registration",
      transformResponse: unwrap<Registration>,
      providesTags: ["Registration"],
    }),
    register: b.mutation<Registration, string>({
      query: (offeringId) => ({ url: "/registration", method: "POST", body: { offeringId } }),
      invalidatesTags: ["Registration", "Courses"],
    }),
    registerAllCore: b.mutation<Registration, void>({
      query: () => ({ url: "/registration/core", method: "POST" }),
      invalidatesTags: ["Registration", "Courses"],
    }),
    drop: b.mutation<Registration, string>({
      query: (offeringId) => ({ url: `/registration/${offeringId}`, method: "DELETE" }),
      invalidatesTags: ["Registration", "Courses"],
    }),
    getResults: b.query<AcademicRecord, void>({ query: () => "/results", transformResponse: unwrap<AcademicRecord> }),
    getMyCourses: b.query<MyCourse[], void>({ query: () => "/courses", transformResponse: unwrap<MyCourse[]>, providesTags: ["Courses"] }),
    getMyCourse: b.query<CourseDetail, string>({ query: (id) => `/courses/${id}`, transformResponse: unwrap<CourseDetail> }),
  }),
});

export const {
  useGetProfileQuery,
  useGetRegistrationQuery,
  useRegisterMutation,
  useRegisterAllCoreMutation,
  useDropMutation,
  useGetResultsQuery,
  useGetMyCoursesQuery,
  useGetMyCourseQuery,
} = studentAcademicsApi;
