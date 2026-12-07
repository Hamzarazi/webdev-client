"use client";
import { useEffect, useState } from "react";
import { FaCheck, FaUserCircle } from "react-icons/fa";
import { FaPencil } from "react-icons/fa6";
import { IoCloseSharp } from "react-icons/io5";
import * as client from "../../../account/client";
import { useAccountContext, type User } from "../../../account/AccountContext";
const field = "w-full rounded border border-neutral-300 px-2 py-1 text-sm";
export default function PeopleDetails({
  uid,
  onClose,
}: {
  uid: string | null;
  onClose: () => void;
}) {
  const [user, setUser] = useState<Partial<User>>({});
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const { currentUser } = useAccountContext();
  const canEdit = currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
  useEffect(() => {
    if (!uid) return;
    client.findUserById(uid).then((next) => {
      setUser(next ?? {});
      setName(`${next?.firstName ?? ""} ${next?.lastName ?? ""}`.trim());
    });
  }, [uid]);
  if (!uid) return null;
  const saveUser = async () => {
    const [firstName, ...rest] = name.trim().split(" ");
    const lastName = rest.join(" ") || user.lastName || "";
    const updatedUser = { ...user, firstName, lastName, _id: uid };
    await client.updateUser(updatedUser);
    setUser(updatedUser);
    setEditing(false);
    onClose();
  };
  const deleteUser = async () => {
    await client.deleteUser(uid);
    onClose();
  };
  return (
    <div className="wd-people-details fixed end-0 top-0 bottom-0 z-20 w-full max-w-sm overflow-y-auto bg-white p-4 shadow">
      <button onClick={onClose} type="button" className="wd-close-details absolute end-2 top-2">
        <IoCloseSharp className="text-3xl" />
      </button>
      <div className="mt-2 text-center">
        <FaUserCircle className="mx-auto text-6xl text-neutral-500" />
      </div>
      <hr className="my-2" />
      <div className="text-lg text-red-700">
        {canEdit && !editing && (
          <FaPencil
            onClick={() => setEditing(true)}
            className="wd-edit float-end mt-2 cursor-pointer text-base"
          />
        )}
        {editing && (
          <FaCheck
            onClick={() => void saveUser()}
            className="wd-save float-end me-2 mt-2 cursor-pointer text-base"
          />
        )}
        {!editing && (
          <div onClick={() => canEdit && setEditing(true)} className={`wd-name ${canEdit ? "cursor-pointer" : ""}`}>
            {user.firstName} {user.lastName}
          </div>
        )}
        {editing && (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="wd-edit-name w-3/4 rounded border border-neutral-300 px-2 py-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") void saveUser();
            }}
          />
        )}
      </div>
      {editing ? (
        <div className="mt-3 flex flex-col gap-2">
          <label className="text-sm">
            Email
            <input
              type="email"
              id="wd-edit-email"
              className={field}
              value={user.email ?? ""}
              onChange={(e) => setUser({ ...user, email: e.target.value })}
            />
          </label>
          <label className="text-sm">
            Role
            <select
              id="wd-edit-role"
              className={field}
              value={user.role ?? "STUDENT"}
              onChange={(e) => setUser({ ...user, role: e.target.value })}
            >
              <option value="STUDENT">Students</option>
              <option value="TA">Assistants</option>
              <option value="FACULTY">Faculty</option>
              <option value="ADMIN">Administrators</option>
            </select>
          </label>
          <label className="text-sm">
            Section
            <input
              id="wd-edit-section"
              className={field}
              value={user.section ?? ""}
              onChange={(e) => setUser({ ...user, section: e.target.value })}
            />
          </label>
        </div>
      ) : (
        <div className="mt-2 text-sm">
          <b>Roles:</b> <span className="wd-roles">{user.role}</span>
          <br />
          <b>Email:</b> <span className="wd-email">{user.email}</span>
          <br />
          <b>Login ID:</b> <span className="wd-login-id">{user.loginId}</span>
          <br />
          <b>Section:</b> <span className="wd-section">{user.section}</span>
          <br />
          <b>Total Activity:</b> <span className="wd-total-activity">{user.totalActivity}</span>
        </div>
      )}
      <hr className="my-3" />
      {canEdit && (
      <button
        onClick={() => void deleteUser()}
        type="button"
        className="wd-delete float-end rounded bg-red-600 px-3 py-1 text-sm text-white"
      >
        Delete
      </button>
      )}
      <button
        onClick={onClose}
        type="button"
        className="wd-cancel float-end me-2 rounded bg-neutral-200 px-3 py-1 text-sm"
      >
        Cancel
      </button>
    </div>
  );
}
