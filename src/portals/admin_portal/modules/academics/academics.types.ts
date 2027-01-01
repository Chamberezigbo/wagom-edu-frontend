export interface GradeBand {
  min: number;
  letter: string;
  points: number;
  remark: string;
}
export interface GradingScale {
  id: string;
  name: string;
  bands: GradeBand[];
  _count?: { programmes: number };
}
export interface Course {
  id: string;
  code: string;
  title: string;
  description: string | null;
  creditUnits: number;
  prerequisites: { id: string; code: string; title: string }[];
}
export interface AssessmentPart {
  name: string;
  weight: number;
}
export interface CurriculumEntry {
  courseId: string;
  semesterNumber: number;
  type: "core" | "elective";
}
export interface Level {
  id?: string;
  name: string;
  semesters: number;
  courses: CurriculumEntry[];
}
export interface ProgrammeSummary {
  id: string;
  code: string;
  name: string;
  award: string;
  durationMonths: number;
  active: boolean;
  gradingScale: { id: string; name: string } | null;
  _count: { levels: number };
}
export interface Programme extends Omit<ProgrammeSummary, "_count"> {
  description: string | null;
  gradingScaleId: string | null;
  assessment: AssessmentPart[] | null;
  levels: { id: string; name: string; order: number; semesters: number; courses: (CurriculumEntry & { course: Course })[] }[];
}
export interface Semester {
  id: string;
  sessionId: string;
  number: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  current: boolean;
}
export interface Session {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  current: boolean;
  semesters: Semester[];
}
export interface Lecturer {
  id: string;
  name: string;
  title: string | null;
  email: string;
  phone: string | null;
  active: boolean;
  _count?: { offerings: number };
}
export interface Offering {
  id: string;
  course: Course;
  lecturer: { id: string; name: string; title: string | null } | null;
}

export interface Applicant {
  id: string;
  firstname: string;
  surname: string;
  email: string;
  phone: string;
  programmeLevel: string;
  programmeChoice: string;
  appliedOn: string;
  suggestedProgrammeIds: string[];
}
export interface StudentRow {
  id: string;
  matricNo: string;
  status: "active" | "suspended" | "graduated" | "withdrawn";
  admission: { firstname: string; surname: string; otherNames: string | null; email: string; phone: string };
  programme: { id: string; code: string; name: string };
  level: { id: string; name: string; order: number };
  _count: { registrations: number };
}

export interface Submission {
  offeringId: string;
  course: { code: string; title: string };
  lecturer: { name: string } | null;
  semester: { name: string; session: { name: string } };
  submitted: number;
  approved: number;
}
export interface SheetGroup {
  programme: { id: string; code: string; name: string };
  components: { name: string; weight: number }[];
  students: { registrationId: string; matricNo: string; name: string; scores: Record<string, number | null>; total: number | null; grade: string | null; status: string }[];
}
