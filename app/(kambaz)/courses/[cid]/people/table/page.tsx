"use client";
import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { emptyUser, useAccountContext, type User } from "../../../../account/AccountContext";
import * as accountClient from "../../../../account/client";
import * as client from "../../../client";
import PeopleTable from "../Table";
const field = "rounded border border-neutral-300 px-2 py-1 text-sm";
export default function PeopleTablePage() {
  const { cid } = useParams();
  const courseId = String(cid);
  const [users, setUsers] = useState<User[]>([]);
  const { currentUser } = useAccountContext();
  const canEdit = Boolean(currentUser) && currentUser?.role !== "STUDENT";
  const [person, setPerson] = useState<User>(emptyUser);
  // Only the users enrolled in this course, read from the enrollments collection
  const fetchUsers = useCallback(async () => {
    try {
      setUsers(await client.findUsersForCourse(courseId));
    } catch {
      setUsers([]);
    }
  }, [courseId]);
  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);
  const addPerson = async () => {
    if (!person.firstName.trim() || !person.lastName.trim()) return;
    const { _id, ...rest } = person;
    void _id;
    const username = `${rest.firstName}.${rest.lastName}.${Date.now()}`
      .toLowerCase()
      .replace(/\s+/g, "");
    const newUser = await accountClient.createUser({ ...rest, username, password: "123" });
    await client.enrollIntoCourse(newUser._id, courseId);
    setPerson(emptyUser);
    await fetchUsers();
  };
  return (
    <div id="wd-people">
      {canEdit && (
        <div id="wd-add-person" className="mb-3 flex flex-wrap items-center gap-2">
          <input
            placeholder="First name"
            className={field}
            value={person.firstName}
            onChange={(e) => setPerson({ ...person, firstName: e.target.value })}
            id="wd-add-person-first-name"
          />
          <input
            placeholder="Last name"
            className={field}
            value={person.lastName}
            onChange={(e) => setPerson({ ...person, lastName: e.target.value })}
            id="wd-add-person-last-name"
          />
          <input
            placeholder="Login ID"
            className={field}
            value={person.loginId}
            onChange={(e) => setPerson({ ...person, loginId: e.target.value })}
            id="wd-add-person-login-id"
          />
          <select
            className={field}
            value={person.role}
            onChange={(e) => setPerson({ ...person, role: e.target.value })}
            id="wd-add-person-role"
          >
            <option value="STUDENT">STUDENT</option>
            <option value="TA">TA</option>
            <option value="FACULTY">FACULTY</option>
          </select>
          <button
            type="button"
            onClick={() => void addPerson()}
            id="wd-add-person-btn"
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            + People
          </button>
        </div>
      )}
      <PeopleTable users={users} fetchUsers={() => void fetchUsers()} />
    </div>
  );
}
