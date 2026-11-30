import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getDemoMuseumMap } from "../../../shared/demoMuseumMap";
import { MuseumMapOverview } from "./MuseumMapOverview";

describe("MuseumMapOverview", () => {
  afterEach(cleanup);

  it("renders the bilingual header and a compact numbered zone legend", () => {
    render(<MuseumMapOverview data={getDemoMuseumMap("vi")} language="vi" />);

    const svg = screen.getByRole("img", { name: /Sơ đồ tổng thể/u });
    expect(svg.textContent).toContain(
      "LỘ TRÌNH THAM QUAN BẢO TÀNG CHỨNG TÍCH CHIẾN TRANH",
    );
    expect(svg.textContent).toContain("PATH THROUGH THE WAR REMNANTS MUSEUM");

    const labels = [...svg.querySelectorAll(".overview-legend-label")].map(
      (node) => node.textContent,
    );
    expect(labels).toHaveLength(13);
    expect(labels[0]).toBe("Sự thật lịch sử");
    expect(labels[10]).toBe("Triển lãm ngắn ngày");
    expect(labels[12]).toBe("Trưng bày ngoài trời");

    const panels = svg.querySelectorAll(".overview-panel-title");
    expect([...panels].map((node) => node.textContent)).toEqual([
      "TẦNG TRỆT / SÂN NGOÀI TRỜI",
      "LẦU 1",
      "LẦU 2",
    ]);
  });

  it("uses red for fixed galleries and blue for service rooms", () => {
    render(<MuseumMapOverview data={getDemoMuseumMap("vi")} language="vi" />);

    const zones = [...document.querySelectorAll(".overview-zone-group")];
    const fills = zones.map((zone) =>
      zone.querySelector(".overview-zone")?.getAttribute("fill"),
    );
    expect(fills).toContain("#C8453B");
    expect(fills).toContain("#3E6FB5");

    const legendColors = [...document.querySelectorAll(".overview-legend-number")]
      .map((node) => node.previousElementSibling?.getAttribute("fill"));
    expect(legendColors.filter((color) => color === "#3E6FB5")).toHaveLength(3);
  });
});
