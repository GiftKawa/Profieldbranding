"use client";

import { useEffect, useRef, useState } from "react";

type MapsListener = { remove: () => void };

type GoogleMapInstance = {
  addListener: (eventName: string, handler: () => void) => MapsListener;
};

type GoogleMarkerInstance = {
  addListener: (eventName: string, handler: () => void) => MapsListener;
};

type GoogleMaps = {
  Map: new (
    element: HTMLElement,
    options: {
      center: { lat: number; lng: number };
      zoom: number;
      mapTypeControl: boolean;
      streetViewControl: boolean;
      fullscreenControl: boolean;
      clickableIcons: boolean;
    },
  ) => GoogleMapInstance;
  Marker: new (options: {
    map: unknown;
    position: { lat: number; lng: number };
    title: string;
    cursor: string;
  }) => GoogleMarkerInstance;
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

function directionsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function GoogleStoreMap({ lat, lng }: { lat: number; lng: number }) {
  const mapNode = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const directions = directionsUrl(lat, lng);

  useEffect(() => {
    const node = mapNode.current;
    if (!node || !key) {
      setFailed(true);
      return;
    }
    let cancelled = false;
    const listeners: MapsListener[] = [];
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
          clickableIcons: false,
        });
        const marker = new window.google.maps.Marker({
          map,
          position,
          title: "Get directions to Profield Company Branding",
          cursor: "pointer",
        });
        const openDirections = () => {
          window.open(directionsUrl(lat, lng), "_blank", "noopener,noreferrer");
        };
        listeners.push(map.addListener("click", openDirections));
        listeners.push(marker.addListener("click", openDirections));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      for (const listener of listeners) listener.remove();
    };
  }, [key, lat, lng]);

  return (
    <div className="absolute inset-0">
      <div ref={mapNode} className="h-full w-full cursor-pointer" role="application" aria-label="Map of Profield Company Branding in Jane Furse. Click the map to get directions." />
      <a
        className="btn btn-line absolute top-3 left-3 z-10 min-h-10 bg-white text-sm shadow"
        href={directions}
        target="_blank"
        rel="noreferrer"
      >
        Get directions
      </a>
      {failed ? (
        <div className="absolute inset-0 grid place-items-center bg-paper-2 p-4 text-center text-sm">
          <a className="font-bold text-blue" href={directions} target="_blank" rel="noreferrer">
            Get directions to the store in Google Maps
          </a>
        </div>
      ) : null}
    </div>
  );
}
