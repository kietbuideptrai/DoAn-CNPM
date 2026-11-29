import { afterEach, describe, expect, it, vi } from "vitest";
import { getMuseumMap, MUSEUM_MAP_PATH } from "./museumClient";

const payload = {
  floors: [
    {
      id: "second_floor",
      name_vi: "Lầu 2",
      name_en: "Second Floor",
      flow_direction_vi: "Theo mũi tên đỏ",
      flow_direction_en: "Follow the red arrows",
      sort_order: 3,
    },
  ],
  entrances: [
    {
      id: "vo-van-tan",
      type_vi: "Lối vào & Lối ra",
      type_en: "Entrance & Exit",
      street: "Đ. Võ Văn Tần",
      nearby_vi: ["Quầy vé"],
      nearby_en: ["Ticket booth"],
      sort_order: 1,
    },
  ],
  facilities: [
    {
      id: "ground-wc",
      floor_id: "second_floor",
      name_vi: "Nhà vệ sinh",
      name_en: "WC",
      location_note_vi: "Góc trên bên trái",
      location_note_en: "Top left",
      sort_order: 1,
    },
  ],
  zones: [
    {
      id: "phong-1",
      floor_id: "second_floor",
      zone_number: 1,
      name: "Phòng Kháng chiến",
      short_name: "Khu 1",
      description: "",
      title_vi: "Những sự thật lịch sử",
      title_en: "Historical Truths",
      location_note: "Góc trên bên phải Lầu 2",
      kind: "gallery",
      x: 60,
      y: 60,
      width: 280,
      height: 180,
      color: "#EAF2EC",
      sort_order: 2,
    },
  ],
  artifacts: [
    {
      slug: "dong-hai-dong-1946",
      title: "1946年発行の2ドン硬貨",
      summary: "",
      image_url: "/images/artifacts/museum-placeholder.svg",
      zone_id: "phong-1",
      x: 120,
      y: 130,
    },
  ],
  unplaced_artifacts: [
    {
      slug: "chua-co-vi-tri",
      title: "Chưa có vị trí",
      summary: "",
      image_url: "/images/artifacts/museum-placeholder.svg",
    },
  ],
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("museum map client", () => {
  it("requests the documented endpoint with the selected language", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "false");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const controller = new AbortController();

    const result = await getMuseumMap("ja", controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(
      `/api/museum/map?lang=ja`,
      expect.objectContaining({ signal: controller.signal }),
    );
    expect(MUSEUM_MAP_PATH).toBe("/api/museum/map");
    expect(result).toEqual(payload);
  });

  it("rejects an incomplete map response", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "false");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ zones: [], artifacts: [{}] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(getMuseumMap("vi")).rejects.toThrow(
      "Dữ liệu hiện vật từ máy chủ không đầy đủ.",
    );
  });

  it("serves the thirteen-zone, three-floor demo map without calling fetch", async () => {
    vi.stubEnv("VITE_DEMO_MODE", "true");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const map = await getMuseumMap("ja");

    expect(map.floors).toHaveLength(3);
    expect(map.entrances).toHaveLength(2);
    expect(map.facilities).toHaveLength(9);
    expect(map.zones).toHaveLength(13);
    expect(map.artifacts).toHaveLength(25);
    expect(map.artifacts[0].title).toBe("A-1スカイレイダー攻撃機");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
