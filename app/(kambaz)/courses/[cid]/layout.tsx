"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../../store/enrollmentsStore";
import { useAccountContext } from "../../account/AccountContext";
import * as client from "../client";
export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const cached = useCoursesStore((state) => state.courses.find((c) => c._id === courseId));
  const [fetched, setFetched] = useState<Course | undefined>(undefined);
  const course = cached ?? fetched;
  const [showCourseNav, setShowCourseNav] = useState(true);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const [enrollmentsLoaded, setEnrollmentsLoaded] = useState(false);

  // A refresh inside a course leaves the caches empty, so read the course and enrollments from the server
  useEffect(() => {
    if (!courseId) return;
    client
      .findCourseById(courseId)
      .then(setFetched)
      .catch(() => setFetched(undefined));
  }, [courseId]);
  useEffect(() => {
    if (!currentUser) return;
    client
      .findMyEnrollments()
      .then(setEnrollments)
      .catch(() => setEnrollments([]))
      .finally(() => setEnrollmentsLoaded(true));
  }, [currentUser, setEnrollments]);

  const allowed =
    !currentUser || !enrollmentsLoaded || isEnrolled(enrollments, currentUser._id, courseId);
  useEffect(() => {
    if (!allowed) router.replace("/dashboard");
  }, [allowed, router]);
  if (!allowed) return null;
  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
        <span id="wd-course-id" className="ms-2 text-base font-normal text-neutral-500">
          ({course?._id})
        </span>
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav && (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
