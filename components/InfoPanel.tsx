"use client";

export default function InfoPanel({
  name,
  close,
}: {
  name: string;
  close: () => void;
}) {
  const descriptions: Record<string, string> = {
    conveyor_01:
      "Main conveyor transporting units between assembly stations.",
    robot_arm:
      "6-axis robotic arm performing automated assembly tasks.",
    inspection_station:
      "Vision-based inspection for quality control.",
    control_panel:
      "Central control interface for factory operations.",
  };

  return (
    <div className="absolute right-6 top-6 z-20 w-[320px] rounded-xl bg-white p-5 shadow-xl">
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold">{name}</h2>
        <button onClick={close}>✕</button>
      </div>

      <p className="mt-3 text-sm text-gray-600">
        {descriptions[name] ?? "Industrial asset in the Meida twin."}
      </p>
    </div>
  );
}