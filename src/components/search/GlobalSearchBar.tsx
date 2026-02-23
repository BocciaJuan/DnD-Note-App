/**
 * Barra de Búsqueda Global Inteligente
 * Busca en personajes, NPCs, locaciones, quests e items
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlobalSearch } from '../../hooks/useDatabase';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  UsersIcon,
  MapPinIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Character, NPC, Location, Quest, Item } from '../../models/types';

interface SearchResult {
  id: string;
  name: string;
  type: 'character' | 'npc' | 'location' | 'quest' | 'item';
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  path: string;
  badge?: string;
}

export default function GlobalSearchBar() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { results, isSearching, search, clearResults } = useGlobalSearch();

  // Convertir resultados a formato unificado
  const getSearchResults = useCallback((): SearchResult[] => {
    if (!results) return [];

    const allResults: SearchResult[] = [];

    // Personajes
    results.characters?.forEach((char: Character) => {
      allResults.push({
        id: char.id,
        name: char.name,
        type: 'character',
        description: `${char.race} ${char.class} - Nivel ${char.level}`,
        icon: UserGroupIcon,
        path: `/characters/${char.id}`,
        badge: char.playerName,
      });
    });

    // NPCs
    results.npcs?.forEach((npc: NPC) => {
      allResults.push({
        id: npc.id,
        name: npc.title ? `${npc.title} ${npc.name}` : npc.name,
        type: 'npc',
        description: npc.occupation,
        icon: UsersIcon,
        path: `/npcs/${npc.id}`,
        badge: npc.faction !== 'independent' ? npc.faction : undefined,
      });
    });

    // Locaciones
    results.locations?.forEach((loc: Location) => {
      allResults.push({
        id: loc.id,
        name: loc.name,
        type: 'location',
        description: loc.locationType,
        icon: MapPinIcon,
        path: `/locations/${loc.id}`,
        badge: loc.isGlitchZone ? 'Zona Glitch' : undefined,
      });
    });

    // Quests
    results.quests?.forEach((quest: Quest) => {
      allResults.push({
        id: quest.id,
        name: quest.name,
        type: 'quest',
        description: quest.questType === 'main' ? 'Principal' : 'Secundaria',
        icon: ClipboardDocumentListIcon,
        path: `/quests/${quest.id}`,
        badge: quest.status,
      });
    });

    // Items
    results.items?.forEach((item: Item) => {
      allResults.push({
        id: item.id,
        name: item.name,
        type: 'item',
        description: `${item.itemType} - ${item.rarity}`,
        icon: CubeIcon,
        path: `/items/${item.id}`,
        badge: item.isHextech ? 'Hextech' : undefined,
      });
    });

    return allResults.slice(0, 10); // Máximo 10 resultados
  }, [results]);

  const searchResults = getSearchResults();

  // Buscar al escribir
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.length >= 2) {
        search(query);
        setIsOpen(true);
      } else {
        clearResults();
        setIsOpen(false);
      }
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [query, search, clearResults]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen || searchResults.length === 0) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % searchResults.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
          break;
        case 'Enter':
          e.preventDefault();
          if (searchResults[selectedIndex]) {
            handleSelect(searchResults[selectedIndex]);
          }
          break;
        case 'Escape':
          setIsOpen(false);
          setQuery('');
          inputRef.current?.blur();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, searchResults, selectedIndex]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        resultsRef.current &&
        !resultsRef.current.contains(e.target as Node) &&
        !inputRef.current?.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (result: SearchResult) => {
    navigate(result.path);
    setQuery('');
    setIsOpen(false);
    clearResults();
  };

  const handleClear = () => {
    setQuery('');
    clearResults();
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'character': return 'text-eter-400';
      case 'npc': return 'text-raiz-400';
      case 'location': return 'text-icor';
      case 'quest': return 'text-hextech-gold';
      case 'item': return 'text-mycelia-glow';
      default: return 'text-slate-400';
    }
  };

  const getBadgeColor = (badge?: string) => {
    if (!badge) return '';
    if (badge === 'Zona Glitch' || badge === 'Hextech') return 'badge-glitch';
    if (badge === 'active') return 'badge-eter';
    if (badge === 'completed') return 'badge-success';
    return 'bg-slate-700';
  };

  return (
    <div className="relative px-4 py-3">
      {/* Input */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          placeholder="Buscar..."
          className="w-full pl-9 pr-8 py-2 bg-slate-800/80 border border-slate-700 rounded-lg text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-eter-500 focus:ring-1 focus:ring-eter-500/50 transition-colors"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div
          ref={resultsRef}
          className="absolute left-4 right-4 top-full mt-2 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto"
        >
          {isSearching ? (
            <div className="p-4 text-center text-slate-500">
              <div className="spinner mx-auto mb-2" />
              Buscando...
            </div>
          ) : searchResults.length > 0 ? (
            <ul>
              {searchResults.map((result, index) => (
                <li key={`${result.type}-${result.id}`}>
                  <button
                    onClick={() => handleSelect(result)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      index === selectedIndex
                        ? 'bg-slate-800'
                        : 'hover:bg-slate-800/50'
                    }`}
                  >
                    <result.icon className={`w-5 h-5 flex-shrink-0 ${getTypeColor(result.type)}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 truncate">
                        {result.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {result.description}
                      </p>
                    </div>
                    {result.badge && (
                      <span className={`text-xs px-2 py-0.5 rounded ${getBadgeColor(result.badge)}`}>
                        {result.badge}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : query.length >= 2 ? (
            <div className="p-4 text-center text-slate-500">
              <p>No se encontraron resultados para "{query}"</p>
              <p className="text-xs mt-1">Intenta con otro término</p>
            </div>
          ) : null}

          {/* Keyboard hints */}
          {searchResults.length > 0 && (
            <div className="px-4 py-2 border-t border-slate-700 bg-slate-800/50 text-xs text-slate-500 flex gap-4">
              <span>↑↓ Navegar</span>
              <span>↵ Seleccionar</span>
              <span>Esc Cerrar</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
