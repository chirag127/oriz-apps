import { StrictMode, useState } from "react"; import { createRoot } from "react-dom/client";
import { Header, Sidebar, Footer } from "@chirag127/shell"; import "./index.css";
const btn = "inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90";
function App() {
  const [user, setUser] = useState<string | null>(null); const [err, setErr] = useState("");
  const go = (k: "google" | "github") => import("./auth").then(m => m.signIn(k)).then(u => setUser(u.displayName ?? u.email), e => setErr(String(e.code ?? e)));
  return <div className="flex min-h-screen flex-col">
    <Header title="oriz app" right={user ? <span className="text-sm">{user}</span> : <button className={btn} onClick={() => go("google")}>Sign in</button>} />
    <div className="flex flex-1"><Sidebar items={[{ href: "/app/", label: "Home" }, { href: "/app/settings/", label: "Settings" }]} />
      <main className="flex-1 p-4 md:p-8"><h1 className="text-2xl font-semibold">App shell</h1>
        <p className="mt-2 text-muted-foreground">Works offline. Sign-in loads Firebase only when you ask for it.</p>
        <div className="mt-6 flex gap-2"><button className={btn} onClick={() => go("google")}>Google</button><button className={btn} onClick={() => go("github")}>GitHub</button></div>
        {err && <p role="alert" className="mt-4 text-sm">{err}</p>}</main></div><Footer /></div>;
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/app/sw.js", { scope: "/app/" });
