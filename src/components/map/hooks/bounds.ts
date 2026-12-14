"use client";

import { useContext, useState, useEffect, useCallback } from "react";
import bbox from "@turf/bbox";
import type { Map } from "maplibre-gl";
import BalDataContext from "@/contexts/bal-data";
import { Toponyme, Voie } from "@/lib/openapi-api-bal";
import { CommuneType } from "@/types/commune";
import { useParams } from "next/navigation";

function useBounds(
  map: Map,
  commune: CommuneType,
  voie: Voie,
  toponyme: Toponyme
) {
  const params = useParams();
  const [bounds, setBounds] = useState<number[]>(commune.bbox);
  const { editingItem } = useContext(BalDataContext);

  const [wasCenteredOnCommuneOnce, setWasCenteredOnCommuneOnce] =
    useState(false);

  const bboxForItem = useCallback(
    (item) => {
      if (map && item && item.trace) {
        return bbox(item.trace);
      } else if (map && item && item.bbox) {
        return item.bbox;
      }
    },
    [map]
  );

  // Sans bbox (élément non chargé ou sans position), on conserve l'emprise courante
  const setBoundsForItem = useCallback(
    (item) => {
      const itemBbox = bboxForItem(item);
      if (itemBbox) {
        setBounds(itemBbox);
      }
    },
    [bboxForItem]
  );

  useEffect(() => {
    if (!map) {
      return;
    }

    if (editingItem) {
      setBoundsForItem(editingItem);
    } else if (!wasCenteredOnCommuneOnce) {
      setBounds(commune.bbox);
      setWasCenteredOnCommuneOnce(true);
    }
  }, [
    editingItem,
    wasCenteredOnCommuneOnce,
    map,
    setBoundsForItem,
    commune.bbox,
  ]);

  useEffect(() => {
    const idVoie = params.idVoie;
    const idToponyme = params.idToponyme;

    if (!map) {
      return;
    }

    if (idVoie) {
      setBoundsForItem(voie);
    } else if (idToponyme) {
      setBoundsForItem(toponyme);
    }
  }, [params, voie, toponyme, map, setBoundsForItem]);

  return bounds;
}

export default useBounds;
