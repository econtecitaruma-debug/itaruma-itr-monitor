import { useRef, useEffect, useState } from "react";
import { MapView } from "./Map";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, AlertTriangle, Loader } from "lucide-react";

interface PropriedadeMarker {
  id: number;
  nome: string;
  latitude: number;
  longitude: number;
  area: number;
  municipio: string;
  scoreRisco?: number;
  severidade?: string;
}

interface MapaPropriedadesProps {
  propriedades: PropriedadeMarker[];
  onPropriedadeClick?: (propriedadeId: number) => void;
  isLoading?: boolean;
}

export function MapaPropriedades({
  propriedades,
  onPropriedadeClick,
  isLoading = false,
}: MapaPropriedadesProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<Map<number, google.maps.marker.AdvancedMarkerElement>>(new Map());
  const [mapLoaded, setMapLoaded] = useState(false);

  // Coordenadas padrão para Itarumã, GO
  const defaultCenter = { lat: -17.8667, lng: -50.1833 };

  // Calcular bounds para mostrar todas as propriedades
  const calculateBounds = () => {
    if (propriedades.length === 0) return null;

    const bounds = new google.maps.LatLngBounds();
    propriedades.forEach((prop) => {
      if (!isNaN(prop.latitude) && !isNaN(prop.longitude)) {
        bounds.extend({ lat: prop.latitude, lng: prop.longitude });
      }
    });
    return bounds;
  };

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    setMapLoaded(true);

    // Limpar marcadores anteriores
    markersRef.current.forEach((marker) => {
      marker.map = null;
    });
    markersRef.current.clear();

    // Adicionar marcadores para cada propriedade
    propriedades.forEach((prop) => {
      if (!isNaN(prop.latitude) && !isNaN(prop.longitude)) {
        const infoWindowContent = `
          <div style="padding: 12px; font-family: Arial, sans-serif; max-width: 250px;">
            <div style="font-weight: bold; font-size: 14px; margin-bottom: 8px;">
              ${prop.nome}
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
              <strong>Localização:</strong> ${prop.municipio}
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
              <strong>Área:</strong> ${prop.area} ha
            </div>
            ${prop.scoreRisco !== undefined ? `
              <div style="font-size: 12px; color: #d32f2f; font-weight: bold; margin-top: 8px;">
                ⚠️ Score de Risco: ${prop.scoreRisco}%
              </div>
            ` : ""}
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #ddd;">
              <button style="background-color: #2563eb; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">
                Ver Detalhes
              </button>
            </div>
          </div>
        `;

        const infoWindow = new google.maps.InfoWindow({
          content: infoWindowContent,
        });

        // Determinar cor do marcador baseado no risco
        let markerColor = "#4CAF50"; // Verde padrão
        if (prop.scoreRisco !== undefined) {
          if (prop.scoreRisco >= 75) markerColor = "#f44336"; // Vermelho crítico
          else if (prop.scoreRisco >= 50) markerColor = "#ff9800"; // Laranja alto
          else if (prop.scoreRisco >= 25) markerColor = "#ffc107"; // Amarelo médio
        }

        const marker = new google.maps.marker.AdvancedMarkerElement({
          map,
          position: { lat: prop.latitude, lng: prop.longitude },
          title: prop.nome,
        });

        // Adicionar listeners
        marker.addListener("click", () => {
          infoWindow.open(map, marker);
          if (onPropriedadeClick) {
            onPropriedadeClick(prop.id);
          }
        });

        markersRef.current.set(prop.id, marker);
      }
    });

    // Ajustar zoom para mostrar todas as propriedades
    const bounds = calculateBounds();
    if (bounds) {
      map.fitBounds(bounds);
      // Adicionar padding ao zoom
      const currentZoom = map.getZoom();
      if (currentZoom !== undefined) {
        map.setZoom(Math.max(currentZoom - 1, 10));
      }
    } else {
      map.setCenter(defaultCenter);
      map.setZoom(12);
    }
  };

  const getSeveridadeColor = (severidade?: string) => {
    switch (severidade) {
      case "critica":
        return "bg-red-100 text-red-800";
      case "alta":
        return "bg-orange-100 text-orange-800";
      case "media":
        return "bg-yellow-100 text-yellow-800";
      case "baixa":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Mapa de Propriedades
        </CardTitle>
        <CardDescription>
          {propriedades.length} propriedade{propriedades.length !== 1 ? "s" : ""} encontrada
          {propriedades.length !== 1 ? "s" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mapa */}
        <div className="rounded-lg overflow-hidden border border-slate-200 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-10">
              <Loader className="h-6 w-6 animate-spin text-slate-600" />
            </div>
          )}
          <MapView
            initialCenter={defaultCenter}
            initialZoom={12}
            onMapReady={handleMapReady}
            className="h-[500px]"
          />
        </div>

        {/* Legenda */}
        <div className="rounded-lg bg-slate-50 p-4 space-y-3">
          <p className="font-semibold text-slate-900">Legenda de Risco</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500"></div>
              <span>Crítico (75-100%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-500"></div>
              <span>Alto (50-74%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
              <span>Médio (25-49%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span>Baixo (0-24%)</span>
            </div>
          </div>
        </div>

        {/* Lista de Propriedades */}
        {propriedades.length > 0 && (
          <div className="space-y-2">
            <p className="font-semibold text-slate-900">Propriedades no Mapa</p>
            <div className="grid gap-2 max-h-[300px] overflow-y-auto">
              {propriedades.map((prop) => (
                <div
                  key={prop.id}
                  className="rounded-lg border border-slate-200 p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                  onClick={() => onPropriedadeClick?.(prop.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{prop.nome}</p>
                      <p className="text-sm text-slate-600">{prop.municipio} • {prop.area} ha</p>
                    </div>
                    {prop.scoreRisco !== undefined && (
                      <Badge
                        className={getSeveridadeColor(prop.severidade)}
                        variant="outline"
                      >
                        {prop.scoreRisco}%
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dica de Uso */}
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
          <p>
            💡 <strong>Dica:</strong> Clique em um marcador ou em uma propriedade na lista para
            ver detalhes. Os marcadores são coloridos de acordo com o score de risco.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
