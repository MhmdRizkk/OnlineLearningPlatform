export default function ProgressBar({ value }) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div style={{ width: "100%", marginTop: 8 }}>
      <div
        style={{
          height: 10,
          background: "#e5e7eb",
          borderRadius: 6,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${safeValue}%`,
            height: "100%",
            background: "linear-gradient(90deg, #2563eb, #7c3aed)",
            transition: "width 0.4s ease",
          }}
        />
      </div>

      <div style={{ fontSize: 12, marginTop: 4 }}>
        {safeValue.toFixed(1)}%
      </div>
    </div>
  );
}
