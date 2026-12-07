import Link from "next/link";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
export default function Labs() {
  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h2>Hamza Razi</h2>
      <p>CS5610 Section 02</p>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab 4
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5" id="wd-lab5-link">
            Lab 5: HTTP Servers
          </Link>
        </li>
        <li>
          <Link href="/labs/lab6" id="wd-lab6-link">
            Lab 6: MongoDB
          </Link>
        </li>
        <li>
          <Link href="/" id="wd-kambaz-link">
            Kambaz
          </Link>
        </li>
        <li>
          <a
            href="https://github.com/Hamzarazi/webdev-client"
            id="wd-github"
            target="_blank"
            rel="noreferrer"
          >
            GitHub repository
          </a>
        </li>
        <li>
          <a
            href="https://github.com/Hamzarazi/webdev-server"
            id="wd-github-server"
            target="_blank"
            rel="noreferrer"
          >
            Node server GitHub repository
          </a>
        </li>
        <li>
          <a href={HTTP_SERVER} id="wd-server-root" target="_blank" rel="noreferrer">
            Node server (Render)
          </a>
        </li>
      </ul>
    </div>
  );
}
