import { memo, useRef } from "react";
import { FaAws, FaCloud, FaJava } from "react-icons/fa";
import { SiPython, SiReact } from "react-icons/si";
import "./SkillsOrbit.css";

// Geometry is expressed on a 600 x 600 design grid; CSS scales it to fit.
const STAGE = 600;
const NODE_RADIUS = 235;
const MAX_TILT = 7;

const gradient = "url(#orbit-gradient)";

const DevOpsIcon = () => (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path
      d="M24 24c-4-6-7-9-12-9a9 9 0 0 0 0 18c5 0 8-3 12-9s7-9 12-9a9 9 0 0 1 0 18c-5 0-8-3-12-9Z"
      stroke={gradient}
      strokeWidth="5"
    />
  </svg>
);

const DataIcon = () => (
  <svg viewBox="0 0 48 48" fill={gradient} aria-hidden="true">
    <rect x="6" y="26" width="9" height="16" rx="1.5" />
    <rect x="20" y="16" width="9" height="26" rx="1.5" />
    <rect x="34" y="6" width="9" height="36" rx="1.5" />
  </svg>
);

const StackIcon = () => (
  <svg viewBox="0 0 48 48" fill={gradient} aria-hidden="true">
    <path d="M24 4 45 14 24 24 3 14Z" />
    <path d="m7.500 21.500 16.500 8 16.500-8 4.500 2.200-21 10-21-10Z" />
    <path d="m7.500 31.500 16.500 8 16.500-8 4.500 2.200-21 10-21-10Z" />
  </svg>
);

// Clockwise from the top, one every 360 / 8 = 45 degrees.
const NODES = [
  { label: "Python", icon: <SiPython fill={gradient} /> },
  { label: "React", icon: <SiReact color="#22c3ee" /> },
  { label: "Java", icon: <FaJava color="#e76f24" /> },
  { label: "DevOps", icon: <DevOpsIcon /> },
  { label: "Data Science", icon: <DataIcon /> },
  { label: "Cloud Computing", icon: <FaCloud color="#3b82f6" /> },
  { label: "AWS", icon: <FaAws color="#232f3e" /> },
  { label: "Full Stack Development", icon: <StackIcon /> },
];

const RINGS = [
  { radius: NODE_RADIUS, variant: "outer", dots: [] },
  { radius: 172, variant: "middle", dots: [15, 195], duration: 26 },
  { radius: 126, variant: "inner", dots: [110, 290], duration: 18 },
];

const toPercent = (value) => `${(value / STAGE) * 100}%`;

function SkillsOrbit() {
  const tiltRef = useRef(null);

  const handlePointerMove = (event) => {
    if (event.pointerType !== "mouse") return;

    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;

    tiltRef.current.style.setProperty("--tilt-x", `${-y * MAX_TILT * 2}deg`);
    tiltRef.current.style.setProperty("--tilt-y", `${x * MAX_TILT * 2}deg`);
  };

  const handlePointerLeave = () => {
    tiltRef.current.style.removeProperty("--tilt-x");
    tiltRef.current.style.removeProperty("--tilt-y");
  };

  return (
    <div
      className="orbit-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <svg width="0" height="0" className="orbit-defs" aria-hidden="true">
        <linearGradient id="orbit-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6d28d9" />
          <stop offset="100%" stopColor="#1d8cf8" />
        </linearGradient>
      </svg>

      <div className="orbit-tilt" ref={tiltRef}>
        <div className="orbit-backdrop" />

        {RINGS.map((ring) => (
          <div
            key={ring.variant}
            className={`orbit-track orbit-track-${ring.variant}`}
            style={{
              width: toPercent(ring.radius * 2),
              height: toPercent(ring.radius * 2),
              animationDuration: ring.duration && `${ring.duration}s`,
            }}
          >
            {ring.dots.map((angle) => (
              <span
                key={angle}
                className="orbit-dot-arm"
                style={{ transform: `rotate(${angle}deg)` }}
              >
                <span className="orbit-dot" />
              </span>
            ))}
          </div>
        ))}

        <div className="orbit-hub">
          <img src="/tx-logo.png" alt="" className="orbit-hub-logo" />
          <span className="orbit-hub-name">TX PATHWING</span>
          <span className="orbit-hub-line" />
        </div>

        <ul className="orbit-nodes orbit-spin">
          {NODES.map((node, index) => {
            const angle = (360 / NODES.length) * index;
            const radians = (angle * Math.PI) / 180;

            return (
              <li
                key={node.label}
                className="orbit-anchor"
                style={{
                  left: toPercent(STAGE / 2 + NODE_RADIUS * Math.sin(radians)),
                  top: toPercent(STAGE / 2 - NODE_RADIUS * Math.cos(radians)),
                }}
              >
                <div className="orbit-counter-spin">
                  <div className="orbit-node">
                    <span className="orbit-node-circle">{node.icon}</span>
                    <span className="orbit-node-label">{node.label}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default memo(SkillsOrbit);
