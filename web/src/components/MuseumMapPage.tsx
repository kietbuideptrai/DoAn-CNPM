import { useState } from "react";
import { Link, useLocation } from "react-router";
import type {
  Language,
  MuseumMapData,
  MuseumZone,
} from "../../../shared/types";
import { useLanguage } from "../context/LanguageContext";
import { useMuseumMap } from "../hooks/useMuseumMap";
import { groupMapArtifacts } from "../utils/mapGroups";
import { MuseumMap } from "./MuseumMap";

export function MuseumMapPage() {
  const { language } = useLanguage();
  const { search } = useLocation();
  const { state, isRetrying, retry } = useMuseumMap(language);

  return (
    <section
      aria-labelledby="map-page-title"
      className="page-section content-width map-page"
    >
      <p className="eyebrow">SƠ ĐỒ BẢO TÀNG</p>
      <h1 id="map-page-title">Bản đồ bảo tàng</h1>
      <p className="map-description">
        Chọn tầng, chạm vào ghim hoặc chọn tên hiện vật để xem thuyết minh chi
        tiết. Lộ trình tham quan: Lầu 2 → Lầu 1 → Tầng Trệt.
      </p>

      {state.status === "loading" ? (
        <div className="loading-state" role="status" aria-live="polite">
          <span className="loading-spinner" aria-hidden="true" />
          <span>Đang tải bản đồ...</span>
        </div>
      ) : state.status === "error" ? (
        <div className="empty-state error-state" role="alert">
          <span className="empty-icon" aria-hidden="true">
            !
          </span>
          <h2>Không thể tải bản đồ</h2>
          <p>{state.error.message}</p>
          <button
            className="button button-primary"
            disabled={isRetrying}
            onClick={retry}
            type="button"
          >
            {isRetrying ? "Đang thử lại..." : "Thử lại"}
          </button>
        </div>
      ) : (
        <MapContent
          data={state.data}
          search={search}
          language={language}
        />
      )}
    </section>
  );
}

interface MapContentProps {
  data: MuseumMapData;
  search: string;
  language: Language;
}

function MapContent({ data, search, language }: MapContentProps) {
  const { groups, items } = groupMapArtifacts(data);
  const floors = [...data.floors].sort(
    (first, second) => first.sort_order - second.sort_order,
  );
  const [activeFloorId, setActiveFloorId] = useState(floors[0]?.id ?? "");
  const activeFloor =
    floors.find((floor) => floor.id === activeFloorId) ?? floors[0];
  const floorName = activeFloor
    ? localized(activeFloor.name_vi, activeFloor.name_en, language)
    : "";

  const visibleZones = data.zones.filter(
    (zone) => zone.floor_id === activeFloor?.id,
  );
  const visibleZoneIds = new Set(visibleZones.map((zone) => zone.id));
  // Nhóm "Các khu vực khác" (zone_id không khớp khu nào) chỉ vẽ trên tầng đầu
  // để không nhân đôi cùng một ghim qua các tab tầng.
  const showUngrouped = activeFloor?.id === floors[0]?.id;
  const isVisible = (zone: MuseumZone | null) =>
    zone === null ? showUngrouped : visibleZoneIds.has(zone.id);
  const visibleItems = items.filter(({ zone }) => isVisible(zone));
  const visibleGroups = groups.filter(({ zone }) => isVisible(zone));
  const facilities = data.facilities.filter(
    (facility) => facility.floor_id === activeFloor?.id,
  );

  return (
    <>
      {floors.length > 1 ? (
        <div aria-label="Chọn tầng" className="map-floor-tabs" role="tablist">
          {floors.map((floor) => {
            const selected = floor.id === activeFloor?.id;
            return (
              <button
                aria-selected={selected}
                className={`map-floor-tab${selected ? " is-active" : ""}`}
                key={floor.id}
                onClick={() => setActiveFloorId(floor.id)}
                role="tab"
                type="button"
              >
                {localized(floor.name_vi, floor.name_en, language)}
              </button>
            );
          })}
        </div>
      ) : null}

      {activeFloor ? (
        <p className="map-flow">
          <strong>{floorName}</strong>
          {activeFloor.flow_direction_vi
            ? ` — ${localized(activeFloor.flow_direction_vi, activeFloor.flow_direction_en, language)}`
            : ""}
        </p>
      ) : null}

      <MuseumMap
        zones={visibleZones}
        items={visibleItems}
        search={search}
        floorName={floorName}
      />

      {data.entrances.length > 0 ? (
        <InfoSection
          id="map-entrances-title"
          items={data.entrances.map((entrance) => ({
            id: entrance.id,
            title: `${localized(entrance.type_vi, entrance.type_en, language)} — ${entrance.street}`,
            detail: localized(
              entrance.nearby_vi.join(", "),
              entrance.nearby_en.join(", "),
              language,
            ),
          }))}
          title="Lối vào và lối ra"
        />
      ) : null}

      {facilities.length > 0 ? (
        <InfoSection
          id="map-facilities-title"
          items={facilities.map((facility) => ({
            id: facility.id,
            title: localized(facility.name_vi, facility.name_en, language),
            detail: localized(
              facility.location_note_vi,
              facility.location_note_en,
              language,
            ),
          }))}
          title={`Tiện ích trên ${floorName}`}
        />
      ) : null}

      {data.unplaced_artifacts && data.unplaced_artifacts.length > 0 ? (
        <p className="map-unplaced-note" role="status">
          Hiện vật chưa có vị trí trên sơ đồ:{" "}
          {data.unplaced_artifacts.map((artifact) => artifact.title).join(", ")}.
        </p>
      ) : null}

      <section
        aria-labelledby="map-list-title"
        className="map-artifact-section"
      >
        <h2 id="map-list-title">Hiện vật theo khu vực</h2>
        <p className="map-language-note" lang={language}>
          Tên hiện vật theo ngôn ngữ bạn đang chọn.
        </p>

        {visibleGroups.length === 0 ? (
          <p className="map-empty" role="status">
            Chưa có hiện vật nào được đặt trên sơ đồ.
          </p>
        ) : (
          <div className="map-artifact-groups">
            {visibleGroups.map((group) => {
              const zoneId = group.zone?.id ?? "khac";
              return (
                <section
                  aria-labelledby={`map-zone-${zoneId}`}
                  className="map-zone-group"
                  key={zoneId}
                >
                  <h3 id={`map-zone-${zoneId}`}>
                    {zoneHeading(group.zone, language)}
                  </h3>
                  <ol className="map-artifact-list">
                    {group.items.map(({ artifact, number }) => (
                      <li key={artifact.slug}>
                        <Link
                          aria-label={`Xem chi tiết: ${artifact.title}`}
                          className="map-artifact-link"
                          to={{
                            pathname: `/artifacts/${encodeURIComponent(artifact.slug)}`,
                            search,
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="map-artifact-number"
                          >
                            {number}
                          </span>
                          <span className="map-artifact-text">
                            <strong>{artifact.title}</strong>
                            <span>{artifact.summary}</span>
                          </span>
                          <span
                            aria-hidden="true"
                            className="map-artifact-arrow"
                          >
                            →
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

interface InfoSectionProps {
  id: string;
  items: Array<{ id: string; title: string; detail: string }>;
  title: string;
}

function InfoSection({ id, items, title }: InfoSectionProps) {
  return (
    <section aria-labelledby={id} className="map-info-section">
      <h2 id={id}>{title}</h2>
      <ul className="map-info-list">
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong>
            {item.detail ? <span>{item.detail}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function localized(
  vietnamese: string,
  english: string,
  language: Language,
): string {
  if (language === "vi" || english.length === 0) {
    return vietnamese;
  }
  return english;
}

function zoneHeading(zone: MuseumZone | null, language: Language): string {
  if (!zone) {
    return "Các khu vực khác";
  }
  if (zone.zone_number <= 0) {
    return zone.name;
  }
  return `Khu ${zone.zone_number}: ${localized(zone.title_vi, zone.title_en, language)}`;
}
