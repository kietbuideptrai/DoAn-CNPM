import { Router } from "express";
import { pool } from "../db/pool";
import { asyncHandler, HttpError } from "../middleware/errors";
import { parseNearbySearch, parsePoiId } from "../services/poi.validation";
import { findNearbyPois, getPoiById } from "../services/pois.service";

export const poiRouter = Router();

/** Đếm POI quanh một tọa độ bất kỳ; mặc định bán kính 1000 m. */
poiRouter.get(
  "/nearby",
  asyncHandler(async (request, response) => {
    const search = parseNearbySearch(request.query);
    response.json(await findNearbyPois(search, pool));
  }),
);

/** Đếm POI quanh một POI đã tạo, dùng chính tọa độ và bán kính của POI đó. */
poiRouter.get(
  "/:id/nearby",
  asyncHandler(async (request, response) => {
    const poi = await getPoiById(parsePoiId(request.params.id), pool);
    if (!poi) {
      throw new HttpError(404, "Không tìm thấy POI");
    }
    response.json(
      await findNearbyPois(
        {
          latitude: poi.latitude,
          longitude: poi.longitude,
          radius_meters: poi.radius_meters,
          exclude_id: poi.id,
        },
        pool,
      ),
    );
  }),
);
