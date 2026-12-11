import GradientWaves from './GradientWaves';

// Full-screen animated waves that stay fixed behind the page content.
export default function Hero() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10">
      <GradientWaves
        waveColor="#2508ab"
        amplitude={2.5}
        swell={35}
        lightAngle={120}
        speed={0.4}
        lightMode
      />
    </div>
  );
}
