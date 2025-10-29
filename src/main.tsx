import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { worker } from "./lib/msw-browser";
import { db } from "./lib/db";
import { seedDatabase } from "./lib/seed-data";

async function initApp() {
  // Start MSW
  await worker.start({
    onUnhandledRequest: 'bypass',
  });

  // Seed database if empty
  await seedDatabase();

  createRoot(document.getElementById("root")!).render(<App />);
}

initApp();
