import { createRoot } from "react-dom/client";
import App from "./App";
import "./style.css";
createRoot(document.getElementById("root")!).render(
  <main>
    <nav>
      EXPERIMENTS　 /　 DECISION JOURNAL <span>Lift Lab</span>
    </nav>
    <h1>Experiment readout</h1>
    <App />
    <footer>
      Mehul Gupta{" "}
      <a href="https://github.com/mgupta646/lift-experiment-lab">
        Source and methods ↗
      </a>
    </footer>
  </main>,
);
