import React from "react";
import WaveGrid from "./WaveGrid";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <main className="main">
        <section className="grid-area">
          <WaveGrid rows={15} cols={20} speed={80} spread={3} running={true} />
        </section>
      </main>
    </div>
  );
}
