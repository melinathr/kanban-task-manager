import { useEffect, useState } from "react";
import { Board } from "./components/kanban/Board";
import { initialBoard } from "./state/boardStore";

type Theme = "dark" | "light";

export default function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="page">
      <header className="header">
        <div className="headerInner">
          <div>
            <h1 className="h1">Kanban Task Manager</h1>
          </div>

          <button
            className="button"
            type="button"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </header>

      <main className="container">
        <Board board={initialBoard} />
      </main>
    </div>
  );
}
