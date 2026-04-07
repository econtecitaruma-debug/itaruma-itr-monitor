/**
 * Componente de Login Gov.br
 * 
 * Permite autenticação via Gov.br OAuth
 * com integração com todas as APIs de consulta por CPF
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AlertCircle, LogIn } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export function LoginGovBr() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getLoginUrl = trpc.govBrOAuth.getLoginUrl.useQuery();

  const handleLogin = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!getLoginUrl.data?.loginUrl) {
        setError('Erro ao obter URL de login');
        return;
      }

      // Salvar state para validação
      if (getLoginUrl.data.state) {
        sessionStorage.setItem('oauth_state', getLoginUrl.data.state);
      }

      // Redirecionar para Gov.br
      window.location.href = getLoginUrl.data.loginUrl;
    } catch (err) {
      setError('Erro ao iniciar login com Gov.br');
      console.error('Login error:', err);
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto p-6 space-y-4">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold">Entrar no Sistema</h2>
        <p className="text-sm text-gray-600">
          Acesse com sua conta Gov.br para consultar dados de ITR, INCRA, CAR e mais
        </p>
      </div>

      {error && (
        <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <Button
        onClick={handleLogin}
        disabled={loading || getLoginUrl.isLoading}
        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
      >
        <LogIn className="w-5 h-5 mr-2" />
        {loading ? 'Conectando...' : 'Entrar com Gov.br'}
      </Button>

      <div className="space-y-2 text-xs text-gray-600 pt-2 border-t">
        <p className="font-semibold">Ao fazer login, você terá acesso a:</p>
        <ul className="space-y-1 ml-2">
          <li>✓ Dados cadastrais (ECAC - Receita Federal)</li>
          <li>✓ Propriedades rurais (SNCR - INCRA)</li>
          <li>✓ CCIR - Certificado de Cadastro</li>
          <li>✓ ITR - Imposto Territorial Rural</li>
          <li>✓ CAR - Cadastro Ambiental Rural</li>
          <li>✓ SICAR - Dados ambientais por estado</li>
        </ul>
      </div>

      <div className="text-xs text-gray-500 text-center pt-2">
        <p>Você será redirecionado para o portal Gov.br para autenticação segura</p>
      </div>
    </Card>
  );
}
