import {
  zoneLegendColor,
  zoneShortLabel,
} from "../../../shared/mapLegend";
import type {
  Language,
  MuseumFloor,
  MuseumMapData,
  MuseumZone,
} from "../../../shared/types";

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Panel {
  key: string;
  floor: MuseumFloor;
  titleVi: string;
  titleEn: string;
  box: Rect;
  map: Rect;
}

const PANEL_BOXES: Rect[] = [
  { x: 20, y: 92, width: 600, height: 572 },
  { x: 636, y: 92, width: 344, height: 278 },
  { x: 636, y: 386, width: 344, height: 278 },
];

const PANEL_MAPS: Rect[] = [
  { x: 28, y: 130, width: 584, height: 516 },
  { x: 644, y: 130, width: 328, height: 232 },
  { x: 644, y: 424, width: 328, height: 232 },
];

const PANEL_TITLES = [
  ["TẦNG TRỆT / SÂN NGOÀI TRỜI", "GROUND FLOOR / COURTYARD"],
  ["LẦU 1", "FIRST FLOOR"],
  ["LẦU 2", "SECOND FLOOR"],
] as const;

// Vị trí tiện ích theo tọa độ gốc 1000×600 của từng tầng.
const FACILITY_CHIPS: Record<
  string,
  { x: number; y: number; vi: string; en: string; tone: "ticket" | "utility" }
> = {
  "ground-ticket": { x: 500, y: 558, vi: "Vé", en: "Tickets", tone: "ticket" },
  "ground-shop": { x: 500, y: 435, vi: "Shop", en: "Shop", tone: "ticket" },
  "ground-coffee": { x: 910, y: 78, vi: "Coffee", en: "Coffee", tone: "ticket" },
  "ground-wc": { x: 70, y: 70, vi: "WC", en: "WC", tone: "utility" },
  "ground-stairs": { x: 175, y: 70, vi: "Thang", en: "Lift", tone: "utility" },
  "first-wc": { x: 70, y: 70, vi: "WC", en: "WC", tone: "utility" },
  "first-stairs": { x: 175, y: 70, vi: "Thang", en: "Lift", tone: "utility" },
  "second-wc": { x: 70, y: 70, vi: "WC", en: "WC", tone: "utility" },
  "second-stairs": { x: 175, y: 70, vi: "Thang", en: "Lift", tone: "utility" },
};

const FLOW_ROUTES: Record<string, Array<[number, number]>> = {
  "first_floor": [
    [175, 75], [560, 390], [800, 240], [800, 115], [175, 75],
  ],
  "second_floor": [
    [175, 75], [800, 115], [800, 390], [430, 400], [430, 220], [175, 75],
  ],
};

function scaleRect(zone: MuseumZone, map: Rect): Rect {
  return {
    x: map.x + (zone.x / 1000) * map.width,
    y: map.y + (zone.y / 600) * map.height,
    width: (zone.width / 1000) * map.width,
    height: (zone.height / 600) * map.height,
  };
}

function scalePoint(x: number, y: number, map: Rect): [number, number] {
  return [map.x + (x / 1000) * map.width, map.y + (y / 600) * map.height];
}

function routePath(points: Array<[number, number]>, map: Rect): string {
  return points
    .map(([x, y], index) => {
      const [px, py] = scalePoint(x, y, map);
      return `${index === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(" ");
}

function barPath(box: Rect): string {
  const { x, y, width } = box;
  const bottom = y + 30;
  return `M${x + 8},${y} H${x + width - 8} Q${x + width},${y} ${x + width},${y + 8} V${bottom} H${x} V${y + 8} Q${x},${y} ${x + 8},${y} Z`;
}

export function MuseumMapOverview({
  data,
  language,
}: {
  data: MuseumMapData;
  language: Language;
}) {
  const floors = [...data.floors].sort((a, b) => a.sort_order - b.sort_order);
  const panels: Panel[] = PANEL_BOXES.flatMap((box, index) => {
    const floor = floors[index];
    if (!floor) return [];
    const [titleVi, titleEn] = PANEL_TITLES[index];
    return [{ key: floor.id, floor, titleVi, titleEn, box, map: PANEL_MAPS[index] }];
  });

  const legendZones = [...data.zones].sort(
    (a, b) => a.zone_number - b.zone_number || a.sort_order - b.sort_order,
  );

  return (
    <div className="map-overview">
      <svg
        aria-label="Sơ đồ tổng thể lộ trình tham quan trên 3 tầng"
        className="museum-map-overview-svg"
        role="img"
        viewBox="0 0 1000 880"
      >
        <defs>
          {panels.map((panel) => (
            <clipPath id={`overview-clip-${panel.key}`} key={panel.key}>
              <rect {...panel.map} rx={4} />
            </clipPath>
          ))}
          <marker
            id="overview-arrow"
            markerHeight={7}
            markerWidth={7}
            orient="auto"
            refX={5}
            refY={3.5}
          >
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#D64B3F" />
          </marker>
        </defs>

        <rect className="overview-header" height={64} width={1000} />
        <text className="overview-title" textAnchor="middle" x={500} y={28}>
          LỘ TRÌNH THAM QUAN BẢO TÀNG CHỨNG TÍCH CHIẾN TRANH
        </text>
        <text className="overview-subtitle" textAnchor="middle" x={500} y={50}>
          PATH THROUGH THE WAR REMNANTS MUSEUM
        </text>
        <rect className="overview-canvas" height={616} width={1000} y={64} />

        {panels.map((panel) => {
          const zones = data.zones
            .filter((zone) => zone.floor_id === panel.floor.id)
            .sort((a, b) => a.sort_order - b.sort_order);
          const facilities = data.facilities.filter(
            (facility) =>
              facility.floor_id === panel.floor.id && FACILITY_CHIPS[facility.id],
          );
          const route = FLOW_ROUTES[panel.floor.id];
          return (
            <g key={panel.key}>
              <rect className="overview-panel" {...panel.box} rx={10} />
              <path
                className="overview-panel-bar"
                d={barPath(panel.box)}
              />
              <text className="overview-panel-title" x={panel.box.x + 12} y={panel.box.y + 21}>
                {language === "vi" ? panel.titleVi : panel.titleEn}
              </text>

              <g clipPath={`url(#overview-clip-${panel.key})`}>
                {zones.map((zone) => {
                  const rect = scaleRect(zone, panel.map);
                  const cx = rect.x + rect.width / 2;
                  const cy = rect.y + rect.height / 2;
                  const color = zoneLegendColor(zone);
                  return (
                    <g className="overview-zone-group" key={zone.id}>
                      <title>{`${zone.zone_number}. ${zone.title_vi} / ${zone.title_en}`}</title>
                      <rect className="overview-zone" fill={color} fillOpacity={0.82}
                        height={rect.height} rx={4} width={rect.width}
                        x={rect.x} y={rect.y} />
                      {zone.zone_number > 0 ? (
                        <g>
                          <circle cx={cx} cy={cy} fill={color} r={11}
                            stroke="#FFFFFF" strokeWidth={1.5} />
                          <text className="overview-zone-number" textAnchor="middle"
                            x={cx} y={cy + 4}>{zone.zone_number}</text>
                        </g>
                      ) : null}
                    </g>
                  );
                })}

                {route ? (
                  <path className="overview-flow" d={routePath(route, panel.map)}
                    markerEnd="url(#overview-arrow)" />
                ) : null}

                {facilities.map((facility) => {
                  const chip = FACILITY_CHIPS[facility.id];
                  const [cx, cy] = scalePoint(chip.x, chip.y, panel.map);
                  const width = panel.key === floors[0]?.id ? 62 : 46;
                  return (
                    <g key={facility.id}>
                      <title>{`${facility.name_vi} / ${facility.name_en}`}</title>
                      <rect className={`overview-chip overview-chip-${chip.tone}`}
                        height={18} rx={6} width={width}
                        x={cx - width / 2} y={cy - 9} />
                      <text className="overview-chip-text" textAnchor="middle"
                        x={cx} y={cy + 4}>
                        {language === "vi" ? chip.vi : chip.en}
                      </text>
                    </g>
                  );
                })}
              </g>

              {panel.key === floors[0]?.id ? (
                <g>
                  <line className="overview-door" x1={300} x2={370} y1={648} y2={648} />
                  <text className="overview-door-text" textAnchor="middle" x={335} y={644}>
                    {language === "vi" ? "Vào" : "In"}
                  </text>
                  <text className="overview-road" textAnchor="middle" x={320} y={662}>
                    Đ. VÕ VĂN TẦN
                  </text>
                  <line className="overview-door" x1={612} x2={612} y1={330} y2={372} />
                  <text className="overview-door-text" textAnchor="end" x={606} y={354}>
                    {language === "vi" ? "Ra" : "Out"}
                  </text>
                  <text className="overview-road" textAnchor="middle"
                    transform="translate(608 400) rotate(90)">
                    Đ. LÊ QUÝ ĐÔN
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        <rect className="overview-footer" height={200} width={1000} y={680} />
        <text className="overview-legend-title" x={40} y={709}>
          CHÚ THÍCH KHU VỰC / ZONE LEGEND
        </text>
        <circle cx={600} cy={704} fill="#C8453B" r={7} />
        <text className="overview-legend-key" x={614} y={708}>
          Khu trưng bày cố định
        </text>
        <circle cx={790} cy={704} fill="#3E6FB5" r={7} />
        <text className="overview-legend-key" x={804} y={708}>
          Phòng chức năng / triển lãm ngắn ngày
        </text>

        {[legendZones.slice(0, 7), legendZones.slice(7, 14)].map((column, columnIndex) =>
          column.map((zone, rowIndex) => {
            const x = columnIndex === 0 ? 40 : 520;
            const y = 730 + rowIndex * 21;
            const color = zoneLegendColor(zone);
            return (
              <g key={zone.id}>
                <circle cx={x + 9} cy={y} fill={color} r={9} />
                <text className="overview-legend-number" textAnchor="middle"
                  x={x + 9} y={y + 4}>{zone.zone_number}</text>
                <text className="overview-legend-label" x={x + 26} y={y + 4}>
                  {zoneShortLabel(zone, language)}
                </text>
              </g>
            );
          }),
        )}
      </svg>
    </div>
  );
}
