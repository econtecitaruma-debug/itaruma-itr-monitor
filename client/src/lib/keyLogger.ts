/**
 * Sistema de Log para Monitorar Erros de Chave em Listas React
 * 
 * Detecta e registra:
 * - Chaves duplicadas
 * - Chaves não únicas
 * - Padrões de erro
 * - Alertas em tempo real
 */

export interface KeyLogEntry {
  timestamp: string;
  component: string;
  listName: string;
  keys: (string | number)[];
  duplicates: (string | number)[];
  severity: 'info' | 'warning' | 'error';
  message: string;
  stackTrace?: string;
}

export interface KeyLogStats {
  totalLogs: number;
  totalErrors: number;
  totalWarnings: number;
  componentsWithErrors: Set<string>;
  duplicatePatterns: Map<string, number>;
  lastError?: KeyLogEntry;
}

class KeyLogger {
  private logs: KeyLogEntry[] = [];
  private stats: KeyLogStats = {
    totalLogs: 0,
    totalErrors: 0,
    totalWarnings: 0,
    componentsWithErrors: new Set(),
    duplicatePatterns: new Map(),
  };

  private maxLogs = 1000; // Manter últimos 1000 logs
  private enableConsoleLogging = true;
  private enableServerLogging = false;
  private serverEndpoint = '/api/logs/keys';

  /**
   * Validar chaves em uma lista e registrar erros
   */
  validateKeys(
    keys: (string | number)[],
    component: string,
    listName: string
  ): { isValid: boolean; duplicates: (string | number)[] } {
    const duplicates = this.findDuplicates(keys);
    const isValid = duplicates.length === 0;

    if (!isValid) {
      this.logError(
        component,
        listName,
        keys,
        duplicates,
        `Chaves duplicadas detectadas: ${duplicates.join(', ')}`
      );
    } else {
      this.logInfo(component, listName, keys, `Chaves validadas com sucesso`);
    }

    return { isValid, duplicates };
  }

  /**
   * Encontrar chaves duplicadas
   */
  private findDuplicates(keys: (string | number)[]): (string | number)[] {
    const seen = new Set<string | number>();
    const duplicates = new Set<string | number>();

    for (const key of keys) {
      if (seen.has(key)) {
        duplicates.add(key);
      }
      seen.add(key);
    }

    return Array.from(duplicates);
  }

  /**
   * Registrar erro de chave
   */
  private logError(
    component: string,
    listName: string,
    keys: (string | number)[],
    duplicates: (string | number)[],
    message: string
  ): void {
    const entry: KeyLogEntry = {
      timestamp: new Date().toISOString(),
      component,
      listName,
      keys,
      duplicates,
      severity: 'error',
      message,
      stackTrace: this.getStackTrace(),
    };

    this.addLog(entry);
    this.stats.totalErrors++;
    this.stats.componentsWithErrors.add(component);

    // Atualizar padrão de duplicatas
    for (const dup of duplicates) {
      const key = `${component}:${dup}`;
      this.stats.duplicatePatterns.set(
        key,
        (this.stats.duplicatePatterns.get(key) || 0) + 1
      );
    }

    if (this.enableConsoleLogging) {
      console.error(`[KeyLogger] ${message}`, {
        component,
        listName,
        duplicates,
        keys,
      });
    }

    if (this.enableServerLogging) {
      this.sendToServer(entry);
    }
  }

  /**
   * Registrar aviso de chave
   */
  private logWarning(
    component: string,
    listName: string,
    keys: (string | number)[],
    message: string
  ): void {
    const entry: KeyLogEntry = {
      timestamp: new Date().toISOString(),
      component,
      listName,
      keys,
      duplicates: [],
      severity: 'warning',
      message,
    };

    this.addLog(entry);
    this.stats.totalWarnings++;

    if (this.enableConsoleLogging) {
      console.warn(`[KeyLogger] ${message}`, { component, listName });
    }
  }

  /**
   * Registrar informação
   */
  private logInfo(
    component: string,
    listName: string,
    keys: (string | number)[],
    message: string
  ): void {
    const entry: KeyLogEntry = {
      timestamp: new Date().toISOString(),
      component,
      listName,
      keys,
      duplicates: [],
      severity: 'info',
      message,
    };

    this.addLog(entry);

    if (this.enableConsoleLogging) {
      console.log(`[KeyLogger] ${message}`, { component, listName });
    }
  }

  /**
   * Adicionar log à lista (com limite de tamanho)
   */
  private addLog(entry: KeyLogEntry): void {
    this.logs.push(entry);
    this.stats.totalLogs++;
    this.stats.lastError = entry;

    // Manter apenas os últimos N logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }
  }

  /**
   * Obter stack trace
   */
  private getStackTrace(): string {
    const error = new Error();
    return error.stack || '';
  }

  /**
   * Enviar logs para servidor
   */
  private async sendToServer(entry: KeyLogEntry): Promise<void> {
    try {
      await fetch(this.serverEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
    } catch (error) {
      console.error('[KeyLogger] Erro ao enviar log para servidor:', error);
    }
  }

  /**
   * Obter todos os logs
   */
  getLogs(): KeyLogEntry[] {
    return [...this.logs];
  }

  /**
   * Obter logs por componente
   */
  getLogsByComponent(component: string): KeyLogEntry[] {
    return this.logs.filter((log) => log.component === component);
  }

  /**
   * Obter logs por severidade
   */
  getLogsBySeverity(severity: 'info' | 'warning' | 'error'): KeyLogEntry[] {
    return this.logs.filter((log) => log.severity === severity);
  }

  /**
   * Obter estatísticas
   */
  getStats(): KeyLogStats {
    return { ...this.stats };
  }

  /**
   * Limpar logs
   */
  clearLogs(): void {
    this.logs = [];
    this.stats = {
      totalLogs: 0,
      totalErrors: 0,
      totalWarnings: 0,
      componentsWithErrors: new Set(),
      duplicatePatterns: new Map(),
    };
  }

  /**
   * Habilitar/desabilitar logging no console
   */
  setConsoleLogging(enabled: boolean): void {
    this.enableConsoleLogging = enabled;
  }

  /**
   * Habilitar/desabilitar logging no servidor
   */
  setServerLogging(enabled: boolean, endpoint?: string): void {
    this.enableServerLogging = enabled;
    if (endpoint) {
      this.serverEndpoint = endpoint;
    }
  }

  /**
   * Exportar logs como JSON
   */
  exportAsJSON(): string {
    return JSON.stringify(
      {
        logs: this.logs,
        stats: {
          ...this.stats,
          componentsWithErrors: Array.from(this.stats.componentsWithErrors),
          duplicatePatterns: Object.fromEntries(
            this.stats.duplicatePatterns
          ),
        },
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  }

  /**
   * Exportar logs como CSV
   */
  exportAsCSV(): string {
    const headers = [
      'Timestamp',
      'Component',
      'List Name',
      'Severity',
      'Message',
      'Duplicates',
    ];
    const rows = this.logs.map((log) => [
      log.timestamp,
      log.component,
      log.listName,
      log.severity,
      log.message,
      log.duplicates.join(';'),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    return csv;
  }

  /**
   * Gerar relatório
   */
  generateReport(): string {
    const stats = this.getStats();
    const errorLogs = this.getLogsBySeverity('error');
    const warningLogs = this.getLogsBySeverity('warning');

    return `
=== RELATÓRIO DE LOGS DE CHAVE ===

Data/Hora: ${new Date().toLocaleString('pt-BR')}

ESTATÍSTICAS GERAIS:
- Total de logs: ${stats.totalLogs}
- Total de erros: ${stats.totalErrors}
- Total de avisos: ${stats.totalWarnings}
- Componentes com erros: ${stats.componentsWithErrors.size}

COMPONENTES COM ERROS:
${Array.from(stats.componentsWithErrors)
  .map((c) => `  - ${c}`)
  .join('\n')}

PADRÕES DE DUPLICATA:
${Array.from(stats.duplicatePatterns.entries())
  .map(([key, count]) => `  - ${key}: ${count} ocorrências`)
  .join('\n')}

ÚLTIMOS ERROS (${Math.min(5, errorLogs.length)}):
${errorLogs
  .slice(-5)
  .map(
    (log) =>
      `  [${log.timestamp}] ${log.component} - ${log.message} (Duplicatas: ${log.duplicates.join(', ')})`
  )
  .join('\n')}

ÚLTIMOS AVISOS (${Math.min(5, warningLogs.length)}):
${warningLogs
  .slice(-5)
  .map((log) => `  [${log.timestamp}] ${log.component} - ${log.message}`)
  .join('\n')}
    `;
  }
}

// Singleton instance
export const keyLogger = new KeyLogger();

// Expor globalmente para debugging
if (typeof window !== 'undefined') {
  (window as any).__keyLogger = keyLogger;
}
