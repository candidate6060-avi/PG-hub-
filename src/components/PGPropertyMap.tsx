import React, { useCallback, useEffect, useState } from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { AlertCircle, Crosshair, ExternalLink, Loader2, MapPin } from 'lucide-react';
import { PGListing } from '../types';
import { formatINR } from '../data/seedListings';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const ATTRIBUTION_IDS = ['gmp_mcp_codeassist_v1_aistudio'];
// Neutral India overview fallback strictly while Places API (New) resolves the exact property pin
const INDIA_OVERVIEW_CENTER: google.maps.LatLngLiteral = { lat: 20.5937, lng: 78.9629 };

interface ResolvedPlaceLocation {
  position: google.maps.LatLngLiteral;
  formattedAddress: string;
}

// Transient in-memory session lookup cache (Record used to avoid Map shadowing)
const sessionLocationCache: Record<string, ResolvedPlaceLocation> = {};

function isQuotaError(err: unknown): boolean {
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('429')
  );
}

interface MapCanvasProps {
  listing: PGListing;
}

const PGMapCanvas: React.FC<MapCanvasProps> = ({ listing }) => {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const map = useMap('pghub-property-map');
  const [markerRef, marker] = useAdvancedMarkerRef();

  const [resolved, setResolved] = useState<ResolvedPlaceLocation | null>(
    () => sessionLocationCache[listing.id] || null
  );
  const [resolving, setResolving] = useState(!sessionLocationCache[listing.id]);
  const [lookupError, setLookupError] = useState('');
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const cached = sessionLocationCache[listing.id];

    if (cached) {
      setResolved(cached);
      setResolving(false);
      setLookupError('');
      setInfoOpen(true);
      return;
    }

    if (!placesLib) return;

    const resolvePropertyLocation = async () => {
      setResolving(true);
      setLookupError('');
      setResolved(null);

      // Modern Places API (New): Place.searchByText (replaces legacy PlacesService / Geocoder)
      // Reference: https://developers.google.com/maps/documentation/javascript/place-search?utm_campaign=gmp_mcp_codeassist_v1_aistudio
      const queries = [
        `${listing.address}, India`,
        `${listing.locality}, ${listing.city}, India`,
        `${listing.city}, India`,
      ];

      for (const textQuery of queries) {
        try {
          const response = await placesLib.Place.searchByText({
            textQuery,
            fields: ['location', 'formattedAddress', 'displayName'],
            language: 'en',
            region: 'IN',
            maxResultCount: 1,
          });

          const firstPlace = response?.places?.[0];
          if (firstPlace?.location) {
            const loc: ResolvedPlaceLocation = {
              position: {
                lat: firstPlace.location.lat(),
                lng: firstPlace.location.lng(),
              },
              formattedAddress: firstPlace.formattedAddress || listing.address,
            };
            sessionLocationCache[listing.id] = loc;
            if (!cancelled) {
              setResolved(loc);
              setResolving(false);
              setInfoOpen(true);
            }
            return;
          }
        } catch (err) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            if (!cancelled) {
              setLookupError('Google Maps location lookup quota was reached.');
              setResolving(false);
            }
            return;
          }
        }
      }

      if (!cancelled) {
        setLookupError('Exact street pin could not be resolved for this address.');
        setResolving(false);
      }
    };

    void resolvePropertyLocation();

    return () => {
      cancelled = true;
    };
  }, [listing.id, listing.address, listing.locality, listing.city, placesLib]);

  // Smoothly pan & zoom to resolved property coordinates
  useEffect(() => {
    if (!map || !resolved) return;
    map.panTo(resolved.position);
    map.setZoom(15);
  }, [map, resolved]);

  const handleRecenter = useCallback(() => {
    if (!map || !resolved) return;
    map.panTo(resolved.position);
    map.setZoom(16);
    setInfoOpen(true);
  }, [map, resolved]);

  const googleMapsUrl = resolved
    ? `https://www.google.com/maps/search/?api=1&query=${resolved.position.lat},${resolved.position.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${listing.name}, ${listing.address}`
      )}`;

  if (apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[340px] sm:h-[380px] rounded-2xl bg-[#F8FAFF] border border-blue-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-11 h-11 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
          <AlertCircle className="w-5 h-5" />
        </div>
        <p className="font-display font-bold text-base text-[#141B34]">
          Interactive map is temporarily unavailable
        </p>
        <p className="mt-1 text-xs text-slate-600 max-w-md">{listing.address}</p>
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2463F5] text-white text-xs font-semibold hover:bg-[#1A53DB] transition-colors"
        >
          <span>View Location on Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Explicit CSS height required so GoogleMap never collapses (CF2) */}
      <div className="relative w-full h-[340px] sm:h-[380px] rounded-2xl overflow-hidden border border-blue-100/90 bg-[#EEF4FF]">
        <GoogleMap
          id="pghub-property-map"
          mapId="DEMO_MAP_ID"
          defaultCenter={resolved?.position || INDIA_OVERVIEW_CENTER}
          defaultZoom={resolved ? 15 : 5}
          gestureHandling="cooperative"
          mapTypeControl={false}
          streetViewControl={true}
          fullscreenControl={true}
          zoomControl={true}
          internalUsageAttributionIds={ATTRIBUTION_IDS}
          style={{ width: '100%', height: '100%' }}
        >
          {resolved && (
            <>
              <AdvancedMarker
                ref={markerRef}
                position={resolved.position}
                title={`${listing.name} — ${listing.locality}`}
                onClick={() => setInfoOpen((prev) => !prev)}
              >
                <Pin
                  background="#2463F5"
                  borderColor="#141B34"
                  glyphColor="#FFFFFF"
                  scale={1.15}
                />
              </AdvancedMarker>

              {infoOpen && marker && (
                <InfoWindow
                  anchor={marker}
                  maxWidth={260}
                  onCloseClick={() => setInfoOpen(false)}
                >
                  <div className="p-1 font-sans">
                    <p className="font-display font-bold text-sm text-[#141B34] leading-snug">
                      {listing.name}
                    </p>
                    <p className="text-xs font-semibold text-[#2463F5] mt-0.5 tabular-nums">
                      {formatINR(listing.monthlyRent)}/month &middot; {listing.pgType}
                    </p>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {resolved.formattedAddress}
                    </p>
                  </div>
                </InfoWindow>
              )}
            </>
          )}
        </GoogleMap>

        {/* Loading indicator overlay while resolving property coordinates */}
        {resolving && (
          <div className="absolute inset-0 bg-white/65 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md border border-blue-100 text-xs font-semibold text-[#141B34]">
              <Loader2 className="w-4 h-4 text-[#2463F5] animate-spin" />
              <span>Locating property on Google Maps...</span>
            </div>
          </div>
        )}

        {/* Recenter button when pin is resolved */}
        {resolved && !resolving && (
          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Re-center map on property marker"
            className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-[#141B34] hover:text-[#2463F5] text-xs font-semibold shadow-md border border-slate-200/80 transition-colors cursor-pointer"
          >
            <Crosshair className="w-3.5 h-3.5 text-[#2463F5]" />
            <span>Center on PG</span>
          </button>
        )}
      </div>

      {/* Location footer bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1 text-xs text-slate-600">
        <div className="flex items-start gap-2 min-w-0">
          <MapPin className="w-4 h-4 text-[#2463F5] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-slate-700 font-medium truncate">
              {resolved?.formattedAddress || listing.address}
            </p>
            {resolved && (
              <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                Coordinates: {resolved.position.lat.toFixed(5)}, {resolved.position.lng.toFixed(5)}
              </p>
            )}
            {lookupError && <p className="text-[11px] text-amber-700 mt-0.5">{lookupError}</p>}
          </div>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F3F7FF] hover:bg-blue-100 text-[#2463F5] font-semibold transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};

export const PGPropertyMap: React.FC<{ listing: PGListing }> = ({ listing }) => {
  if (!MAPS_API_KEY) {
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${listing.name}, ${listing.address}`
    )}`;
    return (
      <div className="rounded-2xl bg-[#F8FAFF] border border-blue-100 p-6 text-center">
        <MapPin className="w-6 h-6 text-[#2463F5] mx-auto mb-2" />
        <p className="text-sm font-semibold text-[#141B34]">{listing.address}</p>
        <p className="text-xs text-slate-500 mt-1">
          Configure your Google Maps API key to render the interactive embedded map.
        </p>
        <a
          href={fallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2463F5] text-white text-xs font-semibold hover:bg-[#1A53DB]"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['marker', 'places']}
      language="en"
      region="IN"
    >
      <PGMapCanvas listing={listing} />
    </APIProvider>
  );
};
