"use client";
import { create } from "zustand";
export type Enrollment = { _id: string; user: string; course: string };
// Client cache of the signed in user's enrollments from the server
type EnrollmentsStore = {
  enrollments: Enrollment[];
  setEnrollments: (enrollments: Enrollment[]) => void;
};
export const useEnrollmentsStore = create<EnrollmentsStore>((set) => ({
  enrollments: [],
  setEnrollments: (enrollments) => set({ enrollments }),
}));
export function isEnrolled(enrollments: Enrollment[], userId: string, courseId: string) {
  return enrollments.some((e) => e.user === userId && e.course === courseId);
}
