import React, { useState } from "react";
import { useToast } from "./components/Toast";

const App: React.FC = () => {
  const { showToast } = useToast();
  const [title, setTitle] = useState("+1 смс");
  const [duration, setDuration] = useState(5);

  return (
    <div style={{backgroundColor: "#faeedd",minHeight:"100vh", paddingTop: 120, padding: 24, fontFamily: "Inter, Arial, sans-serif" }}>
      <h1>Тест</h1>
      <p>Нажмите кнопку, чтобы показать тост.</p>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 12 }}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Текст уведомления"
        />
        <input
          type="number"
          min={1}
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          style={{ width: 80 }}
          placeholder="Секунды"
        />
        <button
          onClick={() => showToast(title, duration)}
          style={{padding: "8px 12px", cursor: "pointer" }}
        >
          Показать тост
        </button>
      </div>
    </div>
  );
};

export default App;