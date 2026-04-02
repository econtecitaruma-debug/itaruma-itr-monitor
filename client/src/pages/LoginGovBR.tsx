import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function LoginGovBR() {
  const [, navigate] = useLocation();
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [senha, setSenha] = useState('');
  const [tipo, setTipo] = useState<'produtor' | 'gestor' | 'prefeitura'>('produtor');
  const [municipio, setMunicipio] = useState('Itarumã');
  const [carregando, setCarregando] = useState(false);

  const validarCredenciais = trpc.govbr.validarCredenciais.useMutation();
  const consultarDadosQuery = trpc.govbr.consultarDadosCompletos.useQuery(
    { cpfCnpj: '', senha: '', tipo: 'produtor' },
    { enabled: false }
  );

  const formatarCPFCNPJ = (valor: string) => {
    const apenasNumeros = valor.replace(/\D/g, '');

    if (apenasNumeros.length <= 11) {
      // CPF: 000.000.000-00
      return apenasNumeros
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{2})$/, '$1-$2');
    } else {
      // CNPJ: 00.000.000/0000-00
      return apenasNumeros
        .replace(/(\d{2})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{4})(\d)/, '$1/$2')
        .replace(/(\d{2})(\d{2})$/, '$1-$2');
    }
  };

  const handleConsultarDados = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cpfCnpj || !senha) {
      toast.error('Preencha todos os campos');
      return;
    }

    setCarregando(true);

    try {
      // Validar credenciais
      const validacao = await validarCredenciais.mutateAsync({
        cpfCnpj,
        senha,
        tipo,
      });

      if (!validacao.sucesso) {
        toast.error('Credenciais inválidas. Verifique CPF/CNPJ e senha.');
        setCarregando(false);
        return;
      }

      toast.success('Credenciais validadas! Consultando dados...');

      // Consultar dados completos
      // Como consultarDadosCompletos é uma query, vamos chamar a API diretamente
      const response = await fetch('/api/trpc/govbr.consultarDadosCompletos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpfCnpj,
          senha,
          tipo,
          municipio,
        }),
      });

      const resultado = await response.json();

      if (resultado?.result?.data?.sucesso) {
        toast.success('Dados consultados com sucesso!');
        // Salvar dados na sessão/localStorage
        sessionStorage.setItem('dadosGovBR', JSON.stringify(resultado.result.data.dados));
        sessionStorage.setItem('cpfCnpjAtivo', cpfCnpj);
        navigate('/consulta-dados-reais');
      } else {
        toast.error(resultado?.result?.data?.mensagem || 'Erro ao consultar dados');
      }
    } catch (error) {
      console.error('Erro:', error);
      toast.error('Erro ao consultar dados em gov.br. Verifique a conexão e tente novamente.');
    } finally {
      setCarregando(false);
    }
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <CardTitle className="text-2xl">Consultar Dados em gov.br</CardTitle>
          <CardDescription>
            Acesse dados reais de ITR, Imposto de Renda e propriedades rurais
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleConsultarDados} className="space-y-4">
            {/* Tipo de Usuário */}
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo de Usuário</Label>
              <Select value={tipo} onValueChange={(value: any) => setTipo(value)}>
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="produtor">Produtor Rural</SelectItem>
                  <SelectItem value="gestor">Gestor Municipal</SelectItem>
                  <SelectItem value="prefeitura">Prefeitura</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* CPF/CNPJ */}
            <div className="space-y-2">
              <Label htmlFor="cpfCnpj">CPF ou CNPJ</Label>
              <Input
                id="cpfCnpj"
                placeholder="000.000.000-00 ou 00.000.000/0000-00"
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(formatarCPFCNPJ(e.target.value))}
                disabled={carregando}
                maxLength={18}
              />
              <p className="text-xs text-gray-500">
                {tipo === 'produtor' ? 'CPF do produtor' : 'CNPJ da prefeitura ou gestor'}
              </p>
            </div>

            {/* Senha */}
            <div className="space-y-2">
              <Label htmlFor="senha">Senha gov.br</Label>
              <Input
                id="senha"
                type="password"
                placeholder="Digite sua senha gov.br"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                disabled={carregando}
              />
            </div>

            {/* Município */}
            <div className="space-y-2">
              <Label htmlFor="municipio">Município</Label>
              <Input
                id="municipio"
                placeholder="Itarumã"
                value={municipio}
                onChange={(e) => setMunicipio(e.target.value)}
                disabled={carregando}
              />
            </div>

            {/* Aviso de Segurança */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-700">
                Suas credenciais são transmitidas de forma segura e não são armazenadas no servidor.
              </p>
            </div>

            {/* Botão de Consulta */}
            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={carregando || cpfCnpj.replace(/\D/g, '').length < 11 || !senha}
            >
              {carregando ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Consultando...
                </>
              ) : (
                'Consultar Dados em gov.br'
              )}
            </Button>
          </form>

          {/* Links Úteis */}
          <div className="mt-6 pt-6 border-t space-y-2 text-sm">
            <p className="text-gray-600">
              Não tem acesso gov.br?{' '}
              <a href="https://acesso.gov.br" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                Crie sua conta
              </a>
            </p>
            <p className="text-gray-600">
              Esqueceu a senha?{' '}
              <a href="https://acesso.gov.br/recuperar-senha" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                Recuperar senha
              </a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
