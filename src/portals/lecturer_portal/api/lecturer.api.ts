import { createApi, fetchBaseQuery, type BaseQueryFn, type FetchArgs, type FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { getSecureItem } from "../../../utils/secureStorage";
import { logout } from "../../../auth/slice/auth.slice";
import type { ClassMember, SheetGroup, LecturerProfile, Material, OfferingDetail, OfferingSummary } from "../lecturer.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}
const unwrap = <T,>(r: ApiResponse<T>) => r.data;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: `${import.meta.env.VITE_API_BASE_URL}/lecturer`,
  prepareHeaders: (headers) => {
    const token = getSecureItem("token");
    if (token) headers.set("authorization", `Bearer ${token}`);
    return headers;
  },
});

// An expired token, or an account the admin switched off, logs the lecturer out.
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (args, api, extra) => {
  const result = await rawBaseQuery(args, api, extra);
  const url = typeof args === "string" ? args : args.url;
  if (result.error?.status === 401 && url !== "/login" && url !== "/password") api.dispatch(logout());
  return result;
};

export const lecturerApi = createApi({
  reducerPath: "lecturerApi",
  baseQuery,
  tagTypes: ["Offerings", "Offering", "Sheet"],
  endpoints: (b) => ({
    login: b.mutation<
      { accessToken: string; lecturer: LecturerProfile },
      { email: string; password: string }
    >({
      query: (body) => ({ url: "/login", method: "POST", body }),
      transformResponse: unwrap<{ accessToken: string; lecturer: LecturerProfile }>,
    }),
    changePassword: b.mutation<void, { currentPassword: string; newPassword: string }>({
      query: (body) => ({ url: "/password", method: "PUT", body }),
    }),
    getOfferings: b.query<OfferingSummary[], void>({
      query: () => "/offerings",
      transformResponse: unwrap<OfferingSummary[]>,
      providesTags: ["Offerings"],
    }),
    getOffering: b.query<OfferingDetail, string>({
      query: (id) => `/offerings/${id}`,
      transformResponse: unwrap<OfferingDetail>,
      providesTags: (_r, _e, id) => [{ type: "Offering", id }],
    }),
    getClassList: b.query<ClassMember[], string>({
      query: (id) => `/offerings/${id}/students`,
      transformResponse: unwrap<ClassMember[]>,
      providesTags: (_r, _e, id) => [{ type: "Offering", id }],
    }),
    getSheet: b.query<SheetGroup[], string>({
      query: (id) => `/offerings/${id}/results`,
      transformResponse: unwrap<SheetGroup[]>,
      providesTags: (_r, _e, id) => [{ type: "Sheet", id }],
    }),
    saveScores: b.mutation<{ saved: number; locked: number }, { id: string; entries: { registrationId: string; scores: Record<string, number | null> }[] }>({
      query: ({ id, entries }) => ({ url: `/offerings/${id}/results`, method: "PUT", body: { entries } }),
      transformResponse: unwrap<{ saved: number; locked: number }>,
      invalidatesTags: (_r, _e, a) => [{ type: "Sheet", id: a.id }],
    }),
    submitScores: b.mutation<{ submitted: number }, string>({
      query: (id) => ({ url: `/offerings/${id}/results/submit`, method: "POST" }),
      transformResponse: unwrap<{ submitted: number }>,
      invalidatesTags: (_r, _e, id) => [{ type: "Sheet", id }],
    }),
    saveOutline: b.mutation<OfferingDetail, { id: string; overview: string; weeks: { topic: string; details: string }[] }>({
      query: ({ id, ...body }) => ({ url: `/offerings/${id}/outline`, method: "PUT", body }),
      transformResponse: unwrap<OfferingDetail>,
      invalidatesTags: (_r, _e, a) => ["Offerings", { type: "Offering", id: a.id }],
    }),
    addMaterial: b.mutation<Material, { offeringId: string; title: string; url: string; kind: string; weekNumber: number | null }>({
      query: ({ offeringId, ...body }) => ({ url: `/offerings/${offeringId}/materials`, method: "POST", body }),
      invalidatesTags: (_r, _e, a) => ["Offerings", { type: "Offering", id: a.offeringId }],
    }),
    deleteMaterial: b.mutation<void, { id: string; offeringId: string }>({
      query: ({ id }) => ({ url: `/materials/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, a) => ["Offerings", { type: "Offering", id: a.offeringId }],
    }),
  }),
});

export const {
  useLoginMutation,
  useChangePasswordMutation,
  useGetOfferingsQuery,
  useGetOfferingQuery,
  useGetClassListQuery,
  useGetSheetQuery,
  useSaveScoresMutation,
  useSubmitScoresMutation,
  useSaveOutlineMutation,
  useAddMaterialMutation,
  useDeleteMaterialMutation,
} = lecturerApi;
