import Connection from "./Connection";
import Todos from "./Todos";
import Users from "../../(kambaz)/account/users/page";
export default function Lab6() {
  return (
    <div id="wd-lab6" className="p-2">
      <h2 className="mb-3 text-2xl font-semibold">Lab 6</h2>
      <Connection />
      <hr className="my-4" />
      <Todos />
      <hr className="my-4" />
      <div id="wd-lab6-users">
        <Users />
      </div>
    </div>
  );
}
