"use client";

import { useEffect, useRef, useState } from "react";

type GoogleMaps = {
  Map: new (
    element: HTMLElement,
    options: {
      center: { lat: number; lng: number };
      zoom: number;
      mapTypeControl: boolean;
      streetViewControl: boolean;
      fullscreenControl: boolean;
    },
  ) => unknown;
  Marker: new (options: {
    map: unknown;
    position: { lat: number; lng: number };
    title: string;
  }) => unknown;
};

declare global {
  interface Window {
    google?: { maps: GoogleMaps };
  }
}

let mapsLoader: Promise<void> | null = null;

function loadGoogleMaps(key: string) {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (mapsLoader) return mapsLoader;
  mapsLoader = new Promise((resolve, reject) => {
    const callbackName = "__profieldMapsReady";
    const readyWindow = window as Window & { __profieldMapsReady?: () => void };
    readyWindow.__profieldMapsReady = () => resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=${callbackName}`;
    script.async = true;
    script.dataset.googleMaps = "true";
    script.onerror = () => {
      mapsLoader = null;
      reject(new Error("Google Maps failed to load"));
    };
    document.head.appendChild(script);
  });
  return mapsLoader;
}

export function GoogleStoreMap({ lat, lng }: { lat: number; lng: number }) {
  const mapNode = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    const node = mapNode.current;
    if (!node || !key) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    loadGoogleMaps(key)
      .then(() => {
        if (cancelled || !window.google?.maps) return;
        const position = { lat, lng };
        const map = new window.google.maps.Map(node, {
          center: position,
          zoom: 16,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        new window.google.maps.Marker({
          map,
          position,
          title: "Profield Company Branding",
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [key, lat, lng]);

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

  return (
    <div className="absolute inset-0">
      <div ref={mapNode} className="h-full w-full" role="application" aria-label="Map of Profield Company Branding in Jane Furse" />
      {failed ? (
        <div className="absolute inset-0 grid place-items-center bg-paper-2 p-4 text-center text-sm">
          <a className="font-bold text-blue" href={mapsLink} target="_blank" rel="noreferrer">
            Open the store location in Google Maps
          </a>
        </div>
      ) : null}
    </div>
  );
}
