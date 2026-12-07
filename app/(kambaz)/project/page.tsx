import Link from "next/link";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const CLIENT_REPO = "https://github.com/Hamzarazi/webdev-client/tree/project";
const SERVER_REPO = "https://github.com/Hamzarazi/webdev-server/tree/project";
const linkClass = "text-blue-700 underline";
// Project landing page: who built it, which section, and where the source lives
export default function ProjectLanding() {
  return (
    <div id="wd-project-landing" className="max-w-3xl">
      <h1 className="mb-1 text-3xl font-semibold">Kambaz Quizzes</h1>
      <p className="mb-6 text-neutral-600">
        CS 5610 Web Development, Fall 2026 final project. A Quizzes section for Kambaz where faculty
        build, preview, and publish quizzes and students take them and review their scores.
      </p>
      <h2 className="mb-2 text-xl font-semibold">Team</h2>
      <table className="mb-6 w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2">Name</th>
            <th className="p-2">Course</th>
            <th className="p-2">Section</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td id="wd-team-member" className="p-2">Hamza Razi</td>
            <td className="p-2">CS 5610</td>
            <td className="p-2">02</td>
          </tr>
        </tbody>
      </table>
      <h2 className="mb-2 text-xl font-semibold">Source and deployments</h2>
      <ul className="mb-6 list-disc pl-6">
        <li>
          Frontend repository (Next.js):{" "}
          <a id="wd-client-repo" href={CLIENT_REPO} className={linkClass} target="_blank" rel="noreferrer">
            {CLIENT_REPO}
          </a>
        </li>
        <li>
          Backend repository (Node, Express, MongoDB):{" "}
          <a id="wd-server-repo" href={SERVER_REPO} className={linkClass} target="_blank" rel="noreferrer">
            {SERVER_REPO}
          </a>
        </li>
        <li>
          Backend API:{" "}
          <a id="wd-server-url" href={HTTP_SERVER} className={linkClass} target="_blank" rel="noreferrer">
            {HTTP_SERVER}
          </a>
        </li>
      </ul>
      <h2 className="mb-2 text-xl font-semibold">Try it</h2>
      <p className="mb-2">
        Faculty account: <code>iron_man</code> / <code>123</code>. Student account:{" "}
        <code>dark_knight</code> / <code>123</code>. Both are in Rocket Propulsion (RS101).
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/account/signin" className="rounded bg-red-600 px-4 py-2 text-white no-underline">
          Sign in to Kambaz
        </Link>
        <Link href="/labs" className="rounded bg-neutral-200 px-4 py-2 no-underline">
          Labs
        </Link>
      </div>
    </div>
  );
}
