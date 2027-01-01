import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../auth/slice/auth.slice";
import { academicsApi } from "../portals/admin_portal/modules/academics/api/academics.api";
import { lecturerApi } from "../portals/lecturer_portal/api/lecturer.api";
import { studentAcademicsApi } from "../portals/student_portal/modules/academics/api/student_academics.api";
import { cmsApi } from "../cms/api/cms.api";
import { authApi } from "../auth/admin_auth/api/authApi";
import { moreApi } from "../landing_page/modules/more/api/more.api";
import { newsApi } from "../portals/admin_portal/modules/news/api/news.api";
import { eventApi } from "../portals/admin_portal/modules/events/api/event.api";
import { testimoniesApi } from "../portals/admin_portal/modules/testimonies/api/testimonies.api";
import { admissionApi } from "../landing_page/modules/admission/api/admission.api";
import { applicationApi } from "../portals/admin_portal/modules/application/api/application.api";
import { studentNewsApi } from "../portals/student_portal/modules/dashboard/api/dashboard.api";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
    [cmsApi.reducerPath]: cmsApi.reducer,
    [studentAcademicsApi.reducerPath]: studentAcademicsApi.reducer,
    [lecturerApi.reducerPath]: lecturerApi.reducer,
    [academicsApi.reducerPath]: academicsApi.reducer,
    [newsApi.reducerPath]: newsApi.reducer,
    [moreApi.reducerPath]: moreApi.reducer,
    [eventApi.reducerPath]: eventApi.reducer,
    [testimoniesApi.reducerPath]: testimoniesApi.reducer,
    [admissionApi.reducerPath]: admissionApi.reducer,
    [applicationApi.reducerPath]: applicationApi.reducer,
    [studentNewsApi.reducerPath]: studentNewsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(authApi.middleware)
      .concat(cmsApi.middleware)
      .concat(studentAcademicsApi.middleware)
      .concat(lecturerApi.middleware)
      .concat(academicsApi.middleware)
      .concat(newsApi.middleware)
      .concat(moreApi.middleware)
      .concat(eventApi.middleware)
      .concat(testimoniesApi.middleware)
      .concat(admissionApi.middleware)
      .concat(applicationApi.middleware)
      .concat(studentNewsApi.middleware),
});

// Types for TypeScript apps
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
