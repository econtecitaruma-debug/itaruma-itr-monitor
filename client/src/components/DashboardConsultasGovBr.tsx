/**
 * Dashboard Consolidado de Consultas Gov.br
 * 
 * Exibe dados consolidados de:
 * - ECAC (Receita Federal)
 * - SNCR (INCRA)
 * - CCIR (Certificado de Cadastro)
 * - ITR (Imposto Territorial Rural)
 * - CAR (Cadastro Ambiental Rural)
 * - SICAR (Dados ambientais por estado)
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle, FileText, MapPin, Leaf, AlertTriangle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export function DashboardConsultasGovBr() {
  const { data: user } = trpc.auth.me.useQuery();
  const [estado] = useState('GO');

  // Usar email como CPF para consultas (simulado)
  const cpf = user?.email?.split('@')[0] || '';

  // Consultas consolidadas
  const ecac = trpc.govBrOAuth.consultarECAC.useQuery(
    { cpf },
    { enabled: !!cpf }
  );

  const sncr = trpc.govBrOAuth.consultarSNCR.useQuery(
    { cpf },
    { enabled: !!cpf }
  );

  const car = trpc.govBrOAuth.consultarCAR.useQuery(
    { cpf },
    { enabled: !!cpf }
  );

  const sicar = trpc.govBrOAuth.consultarSICAR.useQuery(
    { cpf, estado },
    { enabled: !!cpf }
  );

  const consolidado = trpc.govBrOAuth.consultarConsolidado.useQuery(
    { cpf, estado },
    { enabled: !!cpf }
  );

  if (!cpf) {
    return (
      <Card className="p-6 text-center">
        <AlertCircle className="w-12 h-12 mx-auto text-yellow-600 mb-4" />
        <p className="text-gray-600">Faça login com Gov.br para acessar as consultas</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Consultas Gov.br</h1>
        <p className="text-gray-600 mt-2">Usuário: {user?.name} | {user?.email}</p>
      </div>

      <Tabs defaultValue="consolidado" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="consolidado">Consolidado</TabsTrigger>
          <TabsTrigger value="ecac">ECAC</TabsTrigger>
          <TabsTrigger value="sncr">SNCR</TabsTrigger>
          <TabsTrigger value="car">CAR</TabsTrigger>
          <TabsTrigger value="sicar">SICAR</TabsTrigger>
          <TabsTrigger value="ccir">CCIR</TabsTrigger>
        </TabsList>

        {/* Consolidado */}
        <TabsContent value="consolidado" className="space-y-4">
          {consolidado.isLoading ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">Carregando dados consolidados...</p>
            </Card>
          ) : consolidado.data?.success ? (
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold">ECAC</h3>
                  <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                </div>
                <p className="text-sm text-gray-600">Dados cadastrais da Receita Federal</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <MapPin className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold">SNCR</h3>
                  <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                </div>
                <p className="text-sm text-gray-600">Propriedades rurais do INCRA</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Leaf className="w-5 h-5 text-emerald-600" />
                  <h3 className="font-semibold">CAR</h3>
                  <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                </div>
                <p className="text-sm text-gray-600">Cadastro Ambiental Rural</p>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  <h3 className="font-semibold">SICAR</h3>
                  <CheckCircle className="w-4 h-4 text-green-600 ml-auto" />
                </div>
                <p className="text-sm text-gray-600">Dados ambientais por estado</p>
              </Card>
            </div>
          ) : (
            <Card className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <p className="text-red-600">{consolidado.data?.error || 'Erro ao carregar dados'}</p>
            </Card>
          )}
        </TabsContent>

        {/* ECAC */}
        <TabsContent value="ecac">
          {ecac.isLoading ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">Carregando dados ECAC...</p>
            </Card>
          ) : ecac.data?.success && ecac.data?.data ? (
            <Card className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nome</p>
                  <p className="font-semibold">{ecac.data.data?.nome}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Situação</p>
                  <Badge className="bg-green-100 text-green-800">{ecac.data.data?.situacao}</Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Data de Nascimento</p>
                  <p className="font-semibold">{ecac.data.data?.dataNascimento}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Data de Inscrição</p>
                  <p className="font-semibold">{ecac.data.data?.dataInscricao}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-600">Endereço</p>
                  <p className="font-semibold">{ecac.data.data?.endereco}</p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <p className="text-red-600">{ecac.data?.error || 'Erro ao carregar ECAC'}</p>
            </Card>
          )}
        </TabsContent>

        {/* SNCR */}
        <TabsContent value="sncr">
          {sncr.isLoading ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">Carregando propriedades...</p>
            </Card>
          ) : sncr.data?.success && sncr.data?.data?.propriedades ? (
            <div className="space-y-4">
              {sncr.data.data.propriedades.map((prop: any, idx: number) => (
                <Card key={`sncr-${prop.codigoImovel}-${idx}`} className="p-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Nome</p>
                      <p className="font-semibold">{prop.nome}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Código</p>
                      <p className="font-semibold">{prop.codigoImovel}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Localização</p>
                      <p className="font-semibold">{prop.municipio}, {prop.estado}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Área Total</p>
                      <p className="font-semibold">{prop.areaTotalHectares} ha</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <p className="text-red-600">{sncr.data?.error || 'Erro ao carregar SNCR'}</p>
            </Card>
          )}
        </TabsContent>

        {/* CAR */}
        <TabsContent value="car">
          {car.isLoading ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">Carregando dados CAR...</p>
            </Card>
          ) : car.data?.success && car.data?.data ? (
            <Card className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Área de Preservação</p>
                  <p className="font-semibold">{car.data.data?.areaPreservacao} ha</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Reserva Legal</p>
                  <p className="font-semibold">{car.data.data?.areaReservaLegal} ha</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Área Explorada</p>
                  <p className="font-semibold">{car.data.data?.areaExplorada} ha</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Conformidade</p>
                  <Badge className="bg-green-100 text-green-800">{car.data.data?.conformidade}</Badge>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <p className="text-red-600">{car.data?.error || 'Erro ao carregar CAR'}</p>
            </Card>
          )}
        </TabsContent>

        {/* SICAR */}
        <TabsContent value="sicar">
          {sicar.isLoading ? (
            <Card className="p-6 text-center">
              <p className="text-gray-600">Carregando dados SICAR...</p>
            </Card>
          ) : sicar.data?.success && sicar.data?.data ? (
            <Card className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Estado</p>
                  <p className="font-semibold">{sicar.data.data?.estado}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Conformidade Ambiental</p>
                  <Badge className="bg-green-100 text-green-800">
                    {sicar.data.data?.conformidadeAmbiental}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Embargos</p>
                  <p className="font-semibold">{sicar.data.data?.embargos}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Multas</p>
                  <p className="font-semibold">{sicar.data.data?.multas}</p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 text-center">
              <AlertCircle className="w-12 h-12 mx-auto text-red-600 mb-4" />
              <p className="text-red-600">{sicar.data?.error || 'Erro ao carregar SICAR'}</p>
            </Card>
          )}
        </TabsContent>

        {/* CCIR */}
        <TabsContent value="ccir">
          <Card className="p-6 text-center">
            <p className="text-gray-600">Selecione uma propriedade para visualizar o CCIR</p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
