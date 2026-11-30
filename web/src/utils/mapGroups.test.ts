import { describe, expect, it } from "vitest";
import { groupMapArtifacts } from "../../../shared/mapGroups";
import type {
  MuseumMapArtifact,
  MuseumMapData,
  MuseumZone,
  MuseumZoneKind,
} from "../../../shared/types";

function zone(
  id: string,
  floorId: string,
  kind: MuseumZoneKind,
  sortOrder: number,
): MuseumZone {
  return {
    id,
    name: `Khu ${id}`,
    short_name: id,
    description: "",
    kind,
    x: 10,
    y: 10,
    width: 100,
    height: 100,
    color: "#fff",
    sort_order: sortOrder,
    floor_id: floorId,
    zone_number: sortOrder,
    title_vi: `Khu ${id}`,
    title_en: `Zone ${id}`,
    location_note: "",
  };
}

function artifact(slug: string, zoneId: string): MuseumMapArtifact {
  return {
    slug,
    title: slug,
    summary: "Tóm tắt",
    image_url: "/image.jpg",
    zone_id: zoneId,
    x: 50,
    y: 50,
  };
}

function mapData(artifacts: MuseumMapArtifact[]): MuseumMapData {
  return {
    floors: [
      {
        id: "first",
        name_vi: "Lầu 1",
        name_en: "First floor",
        flow_direction_vi: "",
        flow_direction_en: "",
        sort_order: 1,
      },
      {
        id: "ground",
        name_vi: "Tầng trệt",
        name_en: "Ground floor",
        flow_direction_vi: "",
        flow_direction_en: "",
        sort_order: 2,
      },
    ],
    entrances: [],
    facilities: [],
    zones: [
      zone("zone-1", "first", "gallery", 1),
      zone("zone-5", "first", "service", 2),
      zone("zone-10", "ground", "gallery", 3),
    ],
    artifacts,
    unplaced_artifacts: [],
  };
}

describe("groupMapArtifacts", () => {
  it("giữ hiện vật trong khu service đúng tầng, không rơi vào nhóm chung", () => {
    const result = groupMapArtifacts(
      mapData([artifact("a", "zone-5"), artifact("b", "zone-10")]),
    );

    expect(result.items).toHaveLength(2);
    expect(result.items.map((item) => item.artifact.slug)).toEqual(["a", "b"]);
    expect(result.items[0].zone?.id).toBe("zone-5");
    expect(result.groups.map((group) => group.zone?.id ?? "khac")).toEqual([
      "zone-5",
      "zone-10",
    ]);
  });

  it("vẫn gom slug có zone_id không tồn tại vào nhóm chung", () => {
    const result = groupMapArtifacts(mapData([artifact("unknown", "zone-404")]));

    expect(result.items).toHaveLength(1);
    expect(result.items[0].zone).toBeNull();
    expect(result.groups[0].zone).toBeNull();
  });
});
