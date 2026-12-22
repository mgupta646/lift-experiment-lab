import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
import { title, question, tech, repo, color, number, paths } from "./meta";
document.documentElement.style.setProperty("--accent", color);
createRoot(document.getElementById("root")!).render(
  <main>
    <nav>
      <span>
        <em>MG</em> Mehul Gupta
      </span>
      <a href={"https://github.com/mgupta646/" + repo}>View source ↗</a>
    </nav>
    <header>
      <div>
        <small>
          Project 0{number}　 /　 {tech}
        </small>
        <h1>{title}</h1>
        <p>{question}</p>
      </div>
      <svg width="235" height="120" viewBox="0 0 235 120" aria-hidden="true">
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            opacity={0.28 + (0.72 * i) / paths.length}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        ))}
      </svg>
    </header>
    <App />
    <footer>
      Mehul Gupta　 /　 AI &amp; Product　 ·　{" "}
      <a href={"https://github.com/mgupta646/" + repo + "#method"}>
        Method and limitations ↗
      </a>
    </footer>
  </main>,
);
