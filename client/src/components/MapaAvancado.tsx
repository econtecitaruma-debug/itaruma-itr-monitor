import { useRef, useEffect, useState } from "react";
import { MapView } from "./Map";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Satellite, Map as MapIcon, Maximize2 } from "lucide-react";

interface MapaAvancadoProps {
  latitude: number | string;
  longitude: number | string;
  nome: string;
  area?: number;
  municipio?: string;
  estado?: string;
  scoreRisco?: number;
}

export function MapaAvancado({
  latitude,
  longitude,
  nome,
  area,
  municipio,
  estado,
  scoreRisco,
}: MapaAvancadoProps) {
  const mapRef = useRef<google.maps.Map | null>(null);
  const [mapType, setMapType] = useState<"roadmap" | "satellite" | "terrain" | "hybrid">("roadmap");
  const [showTraffic, setShowTraffic] = useState(false);
  const [showTransit, setShowTransit] = useState(false);
  const trafficLayerRef = useRef<google.maps.TrafficLayer | null>(null);
  const transitLayerRef = useRef<google.maps.TransitLayer | null>(null);

  const lat = typeof latitude === "string" ? parseFloat(latitude) : latitude;
  const lng = typeof longitude === "string" ? parseFloat(longitude) : longitude;
  const coordenadas_validas = !isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0;

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;

    if (coordenadas_validas) {
      map.setCenter({ lat, lng });
      map.setZoom(15);

      // Criar marcador
      const infoWindowContent = `
        <div style="padding: 12px; font-family: Arial, sans-serif;">
          <div style="font-weight: bold; font-size: 14px; margin-bottom: 8px;">
            ${nome}
          </div>
          ${municipio ? `<div style="font-size: 12px; color: #666; margin-bottom: 4px;"><strong>Localização:</strong> ${municipio}${estado ? ", " + estado : ""}</div>` : ""}
          ${area ? `<div style="font-size: 12px; color: #666; margin-bottom: 4px;"><strong>Área:</strong> ${area} ha</div>` : ""}
          ${scoreRisco !== undefined ? `<div style="font-size: 12px; color: #d32f2f; font-weight: bold; margin-top: 8px;">⚠️ Score de Risco: ${scoreRisco}%</div>` : ""}
        </div>
      `;

      const infoWindow = new google.maps.InfoWindow({
        content: infoWindowContent,
      });

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat, lng },
        title: nome,
      });

      marker.addListener("click", () => {
        infoWindow.open(map, marker);
      });

      infoWindow.open(map, marker);

      // Inicializar camadas
      trafficLayerRef.current = new google.maps.TrafficLayer();
      transitLayerRef.current = new google.maps.TransitLayer();
    }
  };

  const handleMapTypeChange = (type: "roadmap" | "satellite" | "terrain" | "hybrid") => {
    setMapType(type);
    if (mapRef.current) {
      mapRef.current.setMapTypeId(type);
    }
  };

  const toggleTrafficLayer = () => {
    if (trafficLayerRef.current && mapRef.current) {
      if (showTraffic) {
        trafficLayerRef.current.setMap(null);
      } else {
        trafficLayerRef.current.setMap(mapRef.current);
      }
      setShowTraffic(!showTraffic);
    }
  };

  const toggleTransitLayer = () => {
    if (transitLayerRef.current && mapRef.current) {
      if (showTransit) {
        transitLayerRef.current.setMap(null);
      } else {
        transitLayerRef.current.setMap(mapRef.current);
      }
      setShowTransit(!showTransit);
    }
  };

  const handleFullscreen = () => {
    const mapElement = document.querySelector("[data-map-container]");
    if (mapElement && mapElement.requestFullscreen) {
      mapElement.requestFullscreen();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MapIcon className="h-5 w-5" />
            Visualização Avançada do Mapa
          </CardTitle>
          {scoreRisco !== undefined && (
            <Badge variant="destructive" className="text-lg px-3 py-1">
              Risco: {scoreRisco}%
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Controles de Tipo de Mapa */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={mapType === "roadmap" ? "default" : "outline"}
            size="sm"
            onClick={() => handleMapTypeChange("roadmap")}
            className="gap-2"
          >
            <MapIcon className="h-4 w-4" />
            Mapa
          </Button>
          <Button
            variant={mapType === "satellite" ? "default" : "outline"}
            size="sm"
            onClick={() => handleMapTypeChange("satellite")}
            className="gap-2"
          >
            <Satellite className="h-4 w-4" />
            Satélite
          </Button>
          <Button
            variant={mapType === "terrain" ? "default" : "outline"}
            size="sm"
            onClick={() => handleMapTypeChange("terrain")}
            className="gap-2"
          >
            <Layers className="h-4 w-4" />
            Terreno
          </Button>
          <Button
            variant={mapType === "hybrid" ? "default" : "outline"}
            size="sm"
            onClick={() => handleMapTypeChange("hybrid")}
            className="gap-2"
          >
            <Layers className="h-4 w-4" />
            Híbrido
          </Button>
          <Button
            variant={showTraffic ? "default" : "outline"}
            size="sm"
            onClick={toggleTrafficLayer}
          >
            Tráfego
          </Button>
          <Button
            variant={showTransit ? "default" : "outline"}
            size="sm"
            onClick={toggleTransitLayer}
          >
            Transporte
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleFullscreen}
            className="gap-2 ml-auto"
          >
            <Maximize2 className="h-4 w-4" />
            Tela Cheia
          </Button>
        </div>

        {/* Mapa */}
        <div
          className="rounded-lg overflow-hidden border border-slate-200"
          data-map-container
        >
          <MapView
            initialCenter={
              coordenadas_validas
                ? { lat, lng }
                : { lat: -17.8667, lng: -50.1833 }
            }
            initialZoom={15}
            onMapReady={handleMapReady}
            className="h-[600px]"
          />
        </div>

        {/* Informações e Dicas */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
            <p className="font-semibold text-blue-900 mb-2">Camadas Disponíveis</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• <strong>Mapa:</strong> Visualização padrão com ruas e limites</li>
              <li>• <strong>Satélite:</strong> Imagem aérea de alta resolução</li>
              <li>• <strong>Terreno:</strong> Topografia e relevo</li>
              <li>• <strong>Híbrido:</strong> Satélite com nomes de ruas</li>
            </ul>
          </div>

          <div className="rounded-lg bg-green-50 border border-green-200 p-4">
            <p className="font-semibold text-green-900 mb-2">Controles Adicionais</p>
            <ul className="text-sm text-green-800 space-y-1">
              <li>• <strong>Tráfego:</strong> Mostrar condições de tráfego em tempo real</li>
              <li>• <strong>Transporte:</strong> Mostrar linhas de transporte público</li>
              <li>• <strong>Zoom:</strong> Use o mouse ou os botões de zoom</li>
              <li>• <strong>Tela Cheia:</strong> Expandir mapa para tela inteira</li>
            </ul>
          </div>
        </div>

        {/* Informações da Propriedade */}
        {(nome || municipio || area) && (
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-4">
            <p className="font-semibold text-slate-900 mb-3">Informações da Propriedade</p>
            <div className="grid gap-3 md:grid-cols-3">
              {nome && (
                <div>
                  <p className="text-sm text-slate-600">Nome</p>
                  <p className="font-semibold text-slate-900">{nome}</p>
                </div>
              )}
              {municipio && (
                <div>
                  <p className="text-sm text-slate-600">Localização</p>
                  <p className="font-semibold text-slate-900">
                    {municipio}
                    {estado ? `, ${estado}` : ""}
                  </p>
                </div>
              )}
              {area && (
                <div>
                  <p className="text-sm text-slate-600">Área</p>
                  <p className="font-semibold text-slate-900">{area} ha</p>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
