import { FaPencilAlt, FaTrash } from "react-icons/fa";
import { BsPlus } from "react-icons/bs";
import { IoEllipsisVertical } from "react-icons/io5";
import GreenCheckmark from "./GreenCheckmark";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "../../client";
import { useAccountContext } from "../../../account/AccountContext";
export default function ModuleControlButtons({ moduleId }: { moduleId: string }) {
  const deleteModule = useModulesStore((state) => state.deleteModule);
  const editModule = useModulesStore((state) => state.editModule);
  const { currentUser } = useAccountContext();
  const canEdit = currentUser?.role !== "STUDENT";
  const onRemoveModule = async () => {
    await client.deleteModule(moduleId);
    deleteModule(moduleId);
  };
  return (
    <div className="flex items-center gap-2">
      {canEdit && (
        <>
      <FaPencilAlt
        className="wd-edit-module cursor-pointer text-blue-600"
        onClick={() => editModule(moduleId)}
        title="Edit module"
      />
      <FaTrash
        className="wd-delete-module cursor-pointer text-red-600"
        onClick={onRemoveModule}
        title="Delete module"
      />
        </>
      )}
      <GreenCheckmark />
      {canEdit && (
        <>
          <BsPlus className="text-3xl" />
          <IoEllipsisVertical className="text-xl" />
        </>
      )}
    </div>
  );
}
