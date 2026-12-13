import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { ouvirCasosProximos, type Caso, type Centro } from '@/lib/casos-proximos';
import { obterLocalAtual } from '@/lib/localizacao';

/** Raio padrão da busca de casos. */
export const RAIO_KM = 10;

/** Centro de Maceió: usado se a pessoa não liberar a localização. */
const MACEIO: Centro = { latitude: -9.6498, longitude: -35.7089 };

export type EstadoCasos =
  | { tipo: 'carregando' }
  | { tipo: 'ok'; casos: Caso[]; centro: Centro; usandoMeuLocal: boolean }
  | { tipo: 'erro'; mensagem: string };

type Valor = { estado: EstadoCasos; recarregar: () => void };

const Contexto = createContext<Valor | null>(null);

/** Busca única, em tempo real, compartilhada pelo mapa e pela lista. */
export function CasosProximosProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoCasos>({ tipo: 'carregando' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let parar: (() => void) | undefined;
    let ativo = true;

    obterLocalAtual({ comEndereco: false }).then((r) => {
      if (!ativo) return;
      const centro = r.tipo === 'ok' ? r.local : MACEIO;
      const usandoMeuLocal = r.tipo === 'ok';
      parar = ouvirCasosProximos(
        centro,
        RAIO_KM,
        (casos) => {
          if (ativo) setEstado({ tipo: 'ok', casos, centro, usandoMeuLocal });
        },
        () => {
          if (ativo) setEstado({ tipo: 'erro', mensagem: 'Não foi possível carregar os casos. Verifique a internet.' });
        },
      );
    });

    return () => {
      ativo = false;
      parar?.();
    };
  }, [tentativa]);

  const recarregar = useCallback(() => {
    setEstado({ tipo: 'carregando' });
    setTentativa((t) => t + 1);
  }, []);

  return <Contexto.Provider value={{ estado, recarregar }}>{children}</Contexto.Provider>;
}

export function useCasosProximos() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useCasosProximos precisa estar dentro de <CasosProximosProvider>');
  return ctx;
}
