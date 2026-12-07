"use client";
import { useCallback, useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import { emptyCourse, useCoursesStore, type Course } from "../store/coursesStore";
import { isEnrolled, useEnrollmentsStore } from "../store/enrollmentsStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import { errorMessage } from "../account/client";
const field = "mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5";
export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const setEnrollments = useEnrollmentsStore((state) => state.setEnrollments);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [error, setError] = useState("");
  const { currentUser } = useAccountContext();
  const canEdit = currentUser?.role !== "STUDENT";

  // Signed in: enrolled courses (or all, when the Enrollments toggle is on). Signed out: all courses.
  const loadCourses = useCallback(async () => {
    try {
      if (currentUser) {
        const [list, myEnrollments] = await Promise.all([
          showAllCourses ? client.fetchAllCourses() : client.findMyCourses(),
          client.findMyEnrollments(),
        ]);
        setCourses(list);
        setEnrollments(myEnrollments);
      } else {
        setCourses(await client.fetchAllCourses());
        setEnrollments([]);
      }
      setError("");
    } catch (e) {
      setCourses([]);
      setError(errorMessage(e, "Unable to reach the server"));
    }
  }, [currentUser, showAllCourses, setCourses, setEnrollments]);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  const onAddCourse = async () => {
    try {
      const newCourse = await client.createCourse(course);
      addCourse(newCourse);
      if (currentUser) setEnrollments(await client.findMyEnrollments());
      setError("");
    } catch (e) {
      setError(errorMessage(e, "Sign in to add a course"));
    }
  };
  const onUpdateCourse = async () => {
    try {
      const saved = await client.updateCourse(course);
      updateCourse(saved);
      setError("");
    } catch (e) {
      setError(errorMessage(e, "Select a course with Edit before updating"));
    }
  };
  const onDeleteCourse = async (courseId: string) => {
    try {
      await client.deleteCourse(courseId);
      deleteCourse(courseId);
    } catch (e) {
      setError(errorMessage(e, "Unable to delete course"));
    }
  };
  const onToggleEnrollment = async (courseId: string, enrolled: boolean) => {
    if (!currentUser) return;
    try {
      if (enrolled) {
        await client.unenrollFromCourse(currentUser._id, courseId);
      } else {
        await client.enrollIntoCourse(currentUser._id, courseId);
      }
      await loadCourses();
    } catch (e) {
      setError(errorMessage(e, "Unable to change enrollment"));
    }
  };

  return (
    <div id="wd-dashboard">
      <div className="flex items-center justify-between">
        <h1 id="wd-dashboard-title">Dashboard</h1>
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            onClick={() => setShowAllCourses(!showAllCourses)}
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            Enrollments
          </button>
        )}
      </div>
      <hr />
      {error && <p className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      {canEdit && (
        <>
      <h5 className="mt-2 flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={onAddCourse}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={onUpdateCourse}
        >
          Update
        </button>
      </h5>
      <input
        className={`mt-2 ${field}`}
        value={course.name}
        placeholder="Course name"
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <input
        className={field}
        value={course.number}
        placeholder="Course number"
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
      />
      <input
        type="date"
        className={field}
        value={(course.startDate ?? "").slice(0, 10)}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      <textarea
        className={`mb-3 ${field}`}
        rows={3}
        value={course.description}
        onChange={(e) => setCourse({ ...course, description: e.target.value })}
        id="wd-course-description"
      />
        </>
      )}
      <hr />
      <h2 id="wd-dashboard-published">Published Courses ({courses.length})</h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => {
          const enrolled = currentUser ? isEnrolled(enrollments, currentUser._id, c._id) : undefined;
          return (
            <CourseCard
              key={c._id}
              course={c}
              onEdit={canEdit ? () => setCourse(c) : undefined}
              onDelete={canEdit ? () => onDeleteCourse(c._id) : undefined}
              enrolled={enrolled}
              onToggleEnrollment={
                currentUser ? () => onToggleEnrollment(c._id, Boolean(enrolled)) : undefined
              }
            />
          );
        })}
      </div>
    </div>
  );
}
