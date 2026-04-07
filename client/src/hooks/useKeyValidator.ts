/**
 * Hook customizado para validar chaves em listas React
 * 
 * Uso:
 * const { validateKeys, hasErrors } = useKeyValidator('MyComponent');
 * 
 * // Em um map:
 * {data.map((item, idx) => {
 *   const key = `item-${item.id}-${idx}`;
 *   validateKeys([key]); // Registra a chave
 *   return <div key={key}>{item.name}</div>;
 * })}
 */

import { useEffect, useRef } from 'react';
import { keyLogger } from '@/lib/keyLogger';

interface UseKeyValidatorOptions {
  logToConsole?: boolean;
  logToServer?: boolean;
  throwOnError?: boolean;
}

export function useKeyValidator(
  componentName: string,
  options: UseKeyValidatorOptions = {}
) {
  const {
    logToConsole = true,
    logToServer = false,
    throwOnError = false,
  } = options;

  const keysRef = useRef<Map<string, (string | number)[]>>(new Map());
  const errorsRef = useRef<string[]>([]);

  // Configurar logging
  useEffect(() => {
    keyLogger.setConsoleLogging(logToConsole);
    keyLogger.setServerLogging(logToServer);
  }, [logToConsole, logToServer]);

  /**
   * Validar um conjunto de chaves
   */
  const validateKeys = (
    keys: (string | number)[],
    listName: string = 'default'
  ) => {
    const { isValid, duplicates } = keyLogger.validateKeys(
      keys,
      componentName,
      listName
    );

    if (!isValid) {
      const error = `[${componentName}] Chaves duplicadas em ${listName}: ${duplicates.join(', ')}`;
      errorsRef.current.push(error);

      if (throwOnError) {
        throw new Error(error);
      }
    }

    keysRef.current.set(listName, keys);
  };

  /**
   * Validar array de objetos com extrator de chave
   */
  const validateArrayKeys = <T,>(
    items: T[],
    keyExtractor: (item: T, index: number) => string | number,
    listName: string = 'default'
  ) => {
    const keys = items.map((item, idx) => keyExtractor(item, idx));
    validateKeys(keys, listName);
    return keys;
  };

  /**
   * Obter erros
   */
  const getErrors = () => [...errorsRef.current];

  /**
   * Verificar se há erros
   */
  const hasErrors = () => errorsRef.current.length > 0;

  /**
   * Limpar erros
   */
  const clearErrors = () => {
    errorsRef.current = [];
  };

  /**
   * Obter chaves registradas
   */
  const getRegisteredKeys = (listName?: string) => {
    if (listName) {
      return keysRef.current.get(listName) || [];
    }
    return Array.from(keysRef.current.values()).flat();
  };

  /**
   * Gerar chave única
   */
  const generateUniqueKey = (
    baseKey: string | number,
    index: number,
    suffix?: string
  ): string => {
    const parts = [baseKey, index];
    if (suffix) parts.push(suffix);
    return parts.join('-');
  };

  return {
    validateKeys,
    validateArrayKeys,
    getErrors,
    hasErrors,
    clearErrors,
    getRegisteredKeys,
    generateUniqueKey,
  };
}

/**
 * Hook para monitorar chaves em um array específico
 */
export function useArrayKeyMonitor<T>(
  items: T[],
  keyExtractor: (item: T, index: number) => string | number,
  componentName: string,
  listName: string = 'default'
) {
  const validator = useKeyValidator(componentName);

  useEffect(() => {
    validator.validateArrayKeys(items, keyExtractor, listName);
  }, [items, keyExtractor, componentName, listName, validator]);

  return {
    getErrors: validator.getErrors,
    hasErrors: validator.hasErrors,
    clearErrors: validator.clearErrors,
  };
}
