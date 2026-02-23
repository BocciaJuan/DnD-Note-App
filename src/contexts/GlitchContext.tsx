/**
 * GlitchContext - Contexto global para efectos visuales de Glitch
 *
 * Proporciona acceso al nivel de glitch global de la campaña y
 * aplica efectos visuales automáticos cuando el nivel supera el 70%
 */

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { db } from '../database';
import { CampaignState, CampaignAct } from '../models/types';

interface GlitchContextType {
  glitchLevel: number;
  abyssalThreatLevel: number;
  currentAct: CampaignAct;
  currentPhase: string;
  sessionCount: number;
  isGlitchIntense: boolean; // true cuando glitchLevel > 70
  campaignState: CampaignState | null;
  refreshCampaignState: () => Promise<void>;
  updateCampaignState: (updates: Partial<CampaignState>) => Promise<void>;
}

const GlitchContext = createContext<GlitchContextType | null>(null);

interface GlitchProviderProps {
  children: ReactNode;
  pollInterval?: number; // Intervalo de polling en ms (default: 5000)
}

export function GlitchProvider({ children, pollInterval = 5000 }: GlitchProviderProps) {
  const [campaignState, setCampaignState] = useState<CampaignState | null>(null);
  const [glitchLevel, setGlitchLevel] = useState(0);
  const [abyssalThreatLevel, setAbyssalThreatLevel] = useState(0);
  const [currentAct, setCurrentAct] = useState<CampaignAct>('act_1');
  const [currentPhase, setCurrentPhase] = useState('Introducción');
  const [sessionCount, setSessionCount] = useState(0);

  const isGlitchIntense = glitchLevel > 70;

  const refreshCampaignState = useCallback(async () => {
    try {
      const result = await db.getCampaignState();
      if (result.success && result.data) {
        setCampaignState(result.data);
        setGlitchLevel(result.data.globalGlitchLevel || 0);
        setAbyssalThreatLevel(result.data.abyssalThreatLevel || 0);
        setCurrentAct(result.data.currentAct || 'act_1');
        setCurrentPhase(result.data.currentPhase || 'Introducción');
        setSessionCount(result.data.sessionCount || 0);
      }
    } catch (error) {
      console.error('Error fetching campaign state:', error);
    }
  }, []);

  const updateCampaignState = useCallback(async (updates: Partial<CampaignState>) => {
    try {
      const result = await db.saveCampaignState(updates);
      if (result.success) {
        await refreshCampaignState();
      }
    } catch (error) {
      console.error('Error updating campaign state:', error);
    }
  }, [refreshCampaignState]);

  // Cargar estado inicial
  useEffect(() => {
    refreshCampaignState();
  }, [refreshCampaignState]);

  // Polling para mantener datos actualizados
  useEffect(() => {
    const interval = setInterval(refreshCampaignState, pollInterval);
    return () => clearInterval(interval);
  }, [refreshCampaignState, pollInterval]);

  // Aplicar clase de glitch intenso al body
  useEffect(() => {
    const body = document.body;
    if (isGlitchIntense) {
      body.classList.add('glitch-intense');
    } else {
      body.classList.remove('glitch-intense');
    }
    return () => body.classList.remove('glitch-intense');
  }, [isGlitchIntense]);

  return (
    <GlitchContext.Provider value={{
      glitchLevel,
      abyssalThreatLevel,
      currentAct,
      currentPhase,
      sessionCount,
      isGlitchIntense,
      campaignState,
      refreshCampaignState,
      updateCampaignState,
    }}>
      {children}
    </GlitchContext.Provider>
  );
}

export function useGlitch() {
  const context = useContext(GlitchContext);
  if (!context) {
    throw new Error('useGlitch must be used within a GlitchProvider');
  }
  return context;
}

// Hook para obtener la clase CSS de glitch según el nivel
export function useGlitchClass(localGlitchState?: string) {
  const { isGlitchIntense } = useGlitch();

  // Si hay un estado local de glitch, úsalo
  if (localGlitchState && localGlitchState !== 'none') {
    return `glitch-${localGlitchState}`;
  }

  // Si el nivel global es intenso, retorna la clase de scanline
  if (isGlitchIntense) {
    return 'glitch-scanline';
  }

  return '';
}
