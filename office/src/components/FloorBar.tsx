import type { Floor } from "../data";

type Props = {
  floors: Floor[];
  active: number;
  onSelect: (id: number) => void;
};

export function FloorBar({ floors, active, onSelect }: Props) {
  return (
    <nav className="floorbar" aria-label="층 선택">
      {floors.map((floor) => {
        const heights = [0.35, 0.55, 0.8, 0.45, 0.65].map(
          (base) => Math.max(0.12, base * floor.activity) * 100,
        );
        return (
          <button
            key={floor.id}
            type="button"
            className={`floor${active === floor.id ? " active" : ""}`}
            onClick={() => onSelect(floor.id)}
          >
            <div className="fl">{floor.label}</div>
            <div className="fp">
              {floor.project}
              {floor.count > 0 ? ` · ${floor.count}명` : ""}
            </div>
            <div className="bars" aria-hidden>
              {heights.map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} />
              ))}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
