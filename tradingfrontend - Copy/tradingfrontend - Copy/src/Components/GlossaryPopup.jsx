// client/src/components/GlossaryPopup.jsx

import "./GlossaryPopup.css";

export default function GlossaryPopup({ word, meaning, onClose }) {
  if (!word) return null;

  return (
    <div className="glossary-overlay">
      <div className="glossary-popup">
        <h3>{word.toUpperCase()}</h3>
        <p>{meaning}</p>

        <button className="close-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
