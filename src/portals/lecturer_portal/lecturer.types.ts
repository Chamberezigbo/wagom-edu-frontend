export interface LecturerProfile {
  id: string;
  name: string;
  title: string | null;
  email: string;
}
export interface OfferingSummary {
  id: string;
  course: { id: string; code: string; title: string; creditUnits: number };
  semester: { id: string; name: string; current: boolean; session: { id: string; name: string } };
  _count: { materials: number; weeks: number };
}
export interface Week {
  number: number;
  topic: string;
  details: string | null;
}
export interface Material {
  id: string;
  title: string;
  url: string;
  kind: string;
  weekNumber: number | null;
}
export interface OfferingDetail {
  id: string;
  overview: string | null;
  course: { code: string; title: string; description: string | null; creditUnits: number; prerequisites: { code: string; title: string }[] };
  semester: { id: string; name: string; current: boolean; session: { name: string } };
  weeks: Week[];
  materials: Material[];
}
export interface ClassMember {
  studentId: string;
  matricNo: string;
  firstname: string;
  surname: string;
  otherNames: string | null;
}
export interface SheetStudent {
  registrationId: string;
  matricNo: string;
  name: string;
  scores: Record<string, number | null>;
  total: number | null;
  grade: string | null;
  status: "draft" | "submitted" | "approved";
  note: string | null;
}
export interface SheetGroup {
  programme: { id: string; code: string; name: string };
  hasScale: boolean;
  components: { name: string; weight: number }[];
  students: SheetStudent[];
}
