const VoiceWave = ({ isActive, size = "sm" }) => {
  const isLanding = size === "landing";
  const barCount = 5;
  const barHeight = size === "lg" ? 58 : 20;
  const barWidth = isLanding ? 5 : size === "lg" ? 6 : 3;
  const gap = isLanding ? 4 : size === "lg" ? 6 : 3;
  const landingHeights = [40, 35, 30, 25, 20];

  return (
    <div className="va-wave" style={{ gap }}>
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className="va-wave-bar"
          style={{
            width: barWidth,
            height: isLanding ? landingHeights[i] : barHeight * 0.3,
            animation: isActive
              ? isLanding
                ? `vaWaveLanding 0.95s ${i * 0.12}s infinite cubic-bezier(0.4, 0, 0.2, 1)`
                : `vaWave 0.8s ${i * 0.1}s infinite ease-in-out`
              : "none",
          }}
        />
      ))}
    </div>
  );
};

export default VoiceWave;
