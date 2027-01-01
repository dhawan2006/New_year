"use client";

import { useState } from "react";

export interface DhawanBadgeProps {
  onHoverChange?: (hovering: boolean) => void;
}

export default function DhawanBadge({ onHoverChange }: DhawanBadgeProps) {
  const [isOver, setIsOver] = useState(false);

  const handleEnter = () => {
    setIsOver(true);
    onHoverChange?.(true);
  };

  const handleLeave = () => {
    setIsOver(false);
    onHoverChange?.(false);
  };

  return (
    <header className="headerBlock ig-dhawan-header" data-v-348c9389="">
      <nav className="headerBlock__menu" data-v-348c9389="">
        <button
          type="button"
          className={`ig-dhawan-btn${isOver ? " isOver" : ""}`}
          onMouseEnter={handleEnter}
          onMouseLeave={handleLeave}
          onFocus={handleEnter}
          onBlur={handleLeave}
          aria-label="Dhawan"
        >
          <span className="ig-dhawan-btn__label">Dhawan</span>
        </button>
      </nav>
    </header>
  );
}
