import { useRef, useEffect, useState } from "react";
import { MapView } from "./Map";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, AlertTriangle } from "lucide-react";

interface MapaPropriedadeProps {
  nome: string;
  latitude: number | string;
  longitude: number | string;
  areaTotalHectares: number | string;
  municipio: string;
  estado: string;
  scoreRisco?: number;
  inconsistencias?: Array<{
    tipo: string;
    severidade: string;
  }>;
}

export function MapaPropriedade({
  nome,
  latitude,
  longitude,
  areaTotalHectares,
  municipio,
  estado,
  scoreRisco,
  inconsistencias,
}: MapaPropriedadeProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const lat = typeof latitude === "string" ? parseFloat(latitude) : latitude;
  const lng = typeof longitude === "string" ? parseFloat(longitude) : longitude;

  // Validar coordenadas
  const coordenadas_validas = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;

  // Coordenadas padrão para Itarumã, GO se não houver coordenadas válidas
  const center = coordenadas_validas
    ? { lat, lng }
    : { lat: -17.8667, lng: -50.1833 }; // Itarumã, GO

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    setMapLoaded(true);

    if (coordenadas_validas) {
      // Centralizar no mapa
      map.setCenter({ lat, lng });
      map.setZoom(15);

      // Criar marcador avançado
      const infoWindowContent = `
        <div style="padding: 12px; font-family: Arial, sans-serif;">
          <div style="font-weight: bold; font-size: 14px; margin-bottom: 8px;">
            ${nome}
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
            <strong>Localização:</strong> ${municipio}, ${estado}
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
            <strong>Área:</strong> ${areaTotalHectares} ha
          </div>
          <div style="font-size: 12px; color: #666; margin-bottom: 4px;">
            <strong>Coordenadas:</strong> ${lat.toFixed(4)}, ${lng.toFixed(4)}
          </div>
          ${scoreRisco !== undefined ? `
            <div style="font-size: 12px; color: #d32f2f; font-weight: bold; margin-top: 8px;">
              ⚠️ Score de Risco: ${scoreRisco}%
            </div>
          ` : ""}
        </div>
      `;

      const infoWindow = new google.maps.InfoWindow({
        content: infoWindowContent,
      });

      // Criar marcador
      markerRef.current = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat, lng },
        title: nome,
      });

      // Adicionar listener ao marcador
      markerRef.current.addListener("click", () => {
        infoWindow.open(map, markerRef.current);
      });

      // Abrir info window por padrão
      infoWindow.open(map, markerRef.current);
    }
  };

  const getSeveridadeColor = (severidade: string) => {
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
          Localização da Propriedade
        </CardTitle>
        <CardDescription>
          {coordenadas_validas
            ? `${municipio}, ${estado} • ${areaTotalHectares} ha`
            : "Coordenadas não disponíveis - Exibindo localização de Itarumã, GO"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Mapa */}
        <div className="rounded-lg overflow-hidden border border-slate-200">
          <MapView
            initialCenter={center}
            initialZoom={coordenadas_validas ? 15 : 12}
            onMapReady={handleMapReady}
            className="h-[400px]"
          />
        </div>

        {/* Informações da Propriedade */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Nome da Propriedade</p>
            <p className="font-semibold text-slate-900">{nome}</p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Localização</p>
            <p className="font-semibold text-slate-900">
              {municipio}, {estado}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Área Total</p>
            <p className="font-semibold text-slate-900">{areaTotalHectares} ha</p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-600">Coordenadas</p>
            <p className="font-semibold text-slate-900 text-sm">
              {coordenadas_validas
                ? `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`
                : "Não disponível"}
            </p>
          </div>
        </div>

        {/* Score de Risco */}
        {scoreRisco !== undefined && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <span className="font-semibold text-red-900">Score de Risco</span>
              </div>
              <span className="text-2xl font-bold text-red-600">{scoreRisco}%</span>
            </div>
          </div>
        )}

        {/* Inconsistências */}
        {inconsistencias && inconsistencias.length > 0 && (
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Inconsistências Detectadas
            </p>
            <div className="flex flex-wrap gap-2">
              {inconsistencias.map((inc, idx) => (
                <Badge
                  key={idx}
                  className={getSeveridadeColor(inc.severidade)}
                  variant="outline"
                >
                  {inc.tipo}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Dica de Uso */}
        <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800">
          <p>
            💡 <strong>Dica:</strong> Clique no marcador no mapa para ver detalhes da
            propriedade. Use os controles do mapa para zoom e visualizar diferentes camadas.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
