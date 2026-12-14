import { CommuneType } from "@/types/commune";
import {
  CommuneService,
  ExtendedBaseLocaleDTO,
  ExtendedVoieDTO,
} from "./openapi-api-bal";
import { ApiGeoService } from "./geo-api";
import bbox from "@turf/bbox";

export async function getCommuneWithBBox(
  baseLocale: ExtendedBaseLocaleDTO,
  voies: ExtendedVoieDTO[]
): Promise<CommuneType> {
  const commune: CommuneType = await CommuneService.findCommune(
    baseLocale.commune
  );
  try {
    const communeApiGeo = await ApiGeoService.getCommune(baseLocale.commune, {
      fields: "contour",
    });
    if (communeApiGeo?.contour) {
      commune.bbox = bbox(communeApiGeo.contour);
      commune.contour = communeApiGeo.contour;
    }
  } catch (error) {
    console.error("Error fetching commune contour:", error);
  }

  // Sans contour (geo.api en erreur), on se rabat sur l'emprise des voies.
  // La bbox d'une voie sans numéro positionné est null.
  if (!commune.bbox) {
    const bboxs = voies.map(({ bbox }) => bbox).filter(Boolean);
    if (bboxs.length > 0) {
      commune.bbox = [
        Math.min(...bboxs.map((b) => b[0])),
        Math.min(...bboxs.map((b) => b[1])),
        Math.max(...bboxs.map((b) => b[2])),
        Math.max(...bboxs.map((b) => b[3])),
      ];
    }
  }

  return commune;
}
