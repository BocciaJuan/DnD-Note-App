/**
 * Hook personalizado para operaciones de base de datos
 * Proporciona acceso reactivo a las operaciones CRUD
 */

import { useState, useCallback } from 'react';
import { db } from '../database';
import {
  Character,
  NPC,
  Location,
  Quest,
  Item,
  FilterOptions,
  DBQueryResult,
} from '../models/types';

/**
 * Hook para gestionar personajes
 */
export function useCharacters() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(() => {
    setIsLoading(true);
    setError(null);
    const result = db.getAllCharacters();
    if (result.success && result.data) {
      setCharacters(result.data);
    } else {
      setError(result.error || 'Error al cargar personajes');
    }
    setIsLoading(false);
  }, []);

  const getById = useCallback((id: string): Character | null => {
    const result = db.getCharacter(id);
    return result.success ? result.data || null : null;
  }, []);

  const create = useCallback(async (
    character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<DBQueryResult<Character>> => {
    const result = await db.createCharacter(character);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const update = useCallback(async (
    id: string,
    updates: Partial<Character>
  ): Promise<DBQueryResult<Character>> => {
    const result = await db.updateCharacter(id, updates);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const remove = useCallback(async (id: string): Promise<DBQueryResult<void>> => {
    const result = await db.deleteCharacter(id);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  return {
    characters,
    isLoading,
    error,
    loadAll,
    getById,
    create,
    update,
    remove,
  };
}

/**
 * Hook para gestionar NPCs
 */
export function useNPCs() {
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback((filter?: FilterOptions) => {
    setIsLoading(true);
    setError(null);
    const result = db.getAllNPCs(filter);
    if (result.success && result.data) {
      setNpcs(result.data);
    } else {
      setError(result.error || 'Error al cargar NPCs');
    }
    setIsLoading(false);
  }, []);

  const getById = useCallback((id: string): NPC | null => {
    const result = db.getNPC(id);
    return result.success ? result.data || null : null;
  }, []);

  const create = useCallback(async (
    npc: Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<DBQueryResult<NPC>> => {
    const result = await db.createNPC(npc);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const update = useCallback(async (
    id: string,
    updates: Partial<NPC>
  ): Promise<DBQueryResult<NPC>> => {
    const result = await db.updateNPC(id, updates);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const remove = useCallback(async (id: string): Promise<DBQueryResult<void>> => {
    const result = await db.deleteNPC(id);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  return {
    npcs,
    isLoading,
    error,
    loadAll,
    getById,
    create,
    update,
    remove,
  };
}

/**
 * Hook para gestionar locaciones
 */
export function useLocations() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback((filter?: FilterOptions) => {
    setIsLoading(true);
    setError(null);
    const result = db.getAllLocations(filter);
    if (result.success && result.data) {
      setLocations(result.data);
    } else {
      setError(result.error || 'Error al cargar locaciones');
    }
    setIsLoading(false);
  }, []);

  const getById = useCallback((id: string): Location | null => {
    const result = db.getLocation(id);
    return result.success ? result.data || null : null;
  }, []);

  const create = useCallback(async (
    location: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<DBQueryResult<Location>> => {
    const result = await db.createLocation(location);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const update = useCallback(async (
    id: string,
    updates: Partial<Location>
  ): Promise<DBQueryResult<Location>> => {
    const result = await db.updateLocation(id, updates);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const remove = useCallback(async (id: string): Promise<DBQueryResult<void>> => {
    const result = await db.deleteLocation(id);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  return {
    locations,
    isLoading,
    error,
    loadAll,
    getById,
    create,
    update,
    remove,
  };
}

/**
 * Hook para gestionar quests
 */
export function useQuests() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback((filter?: FilterOptions) => {
    setIsLoading(true);
    setError(null);
    const result = db.getAllQuests(filter);
    if (result.success && result.data) {
      setQuests(result.data);
    } else {
      setError(result.error || 'Error al cargar quests');
    }
    setIsLoading(false);
  }, []);

  const getById = useCallback((id: string): Quest | null => {
    const result = db.getQuest(id);
    return result.success ? result.data || null : null;
  }, []);

  const create = useCallback(async (
    quest: Omit<Quest, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<DBQueryResult<Quest>> => {
    const result = await db.createQuest(quest);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const update = useCallback(async (
    id: string,
    updates: Partial<Quest>
  ): Promise<DBQueryResult<Quest>> => {
    const result = await db.updateQuest(id, updates);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const remove = useCallback(async (id: string): Promise<DBQueryResult<void>> => {
    const result = await db.deleteQuest(id);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  return {
    quests,
    isLoading,
    error,
    loadAll,
    getById,
    create,
    update,
    remove,
  };
}

/**
 * Hook para gestionar items
 */
export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback((filter?: FilterOptions) => {
    setIsLoading(true);
    setError(null);
    const result = db.getAllItems(filter);
    if (result.success && result.data) {
      setItems(result.data);
    } else {
      setError(result.error || 'Error al cargar items');
    }
    setIsLoading(false);
  }, []);

  const getById = useCallback((id: string): Item | null => {
    const result = db.getItem(id);
    return result.success ? result.data || null : null;
  }, []);

  const create = useCallback(async (
    item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<DBQueryResult<Item>> => {
    const result = await db.createItem(item);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const update = useCallback(async (
    id: string,
    updates: Partial<Item>
  ): Promise<DBQueryResult<Item>> => {
    const result = await db.updateItem(id, updates);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  const remove = useCallback(async (id: string): Promise<DBQueryResult<void>> => {
    const result = await db.deleteItem(id);
    if (result.success) loadAll();
    return result;
  }, [loadAll]);

  return {
    items,
    isLoading,
    error,
    loadAll,
    getById,
    create,
    update,
    remove,
  };
}

/**
 * Hook para gestionar la relación de propiedad entre items y entidades (personajes/NPCs).
 * Usa Item.ownerId como fuente única de verdad.
 */
export function useItemOwnership() {
  const [ownerItems, setOwnerItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  /** Carga todos los items que pertenecen a un dueño */
  const loadItemsForOwner = useCallback((ownerId: string) => {
    setIsLoading(true);
    const result = db.getItemsByOwner(ownerId);
    if (result.success && result.data) {
      setOwnerItems(result.data);
    } else {
      setOwnerItems([]);
    }
    setIsLoading(false);
  }, []);

  /** Asigna un item a un dueño (personaje o NPC). Transfiere automáticamente del dueño anterior. */
  const assignItem = useCallback(async (
    itemId: string,
    newOwnerId: string
  ): Promise<DBQueryResult<Item>> => {
    return db.assignItemOwner(itemId, newOwnerId);
  }, []);

  /** Quita el dueño de un item (ownerId = null) */
  const unassignItem = useCallback(async (
    itemId: string
  ): Promise<DBQueryResult<Item>> => {
    return db.assignItemOwner(itemId, null);
  }, []);

  /** Resuelve un ownerId a { name, type, id } buscando en personajes y NPCs */
  const resolveOwner = useCallback((ownerId: string | undefined | null): {
    name: string;
    type: 'character' | 'npc';
    id: string;
  } | null => {
    if (!ownerId) return null;
    const charResult = db.getCharacter(ownerId);
    if (charResult.success && charResult.data) {
      return { name: charResult.data.name, type: 'character', id: ownerId };
    }
    const npcResult = db.getNPC(ownerId);
    if (npcResult.success && npcResult.data) {
      return { name: npcResult.data.name, type: 'npc', id: ownerId };
    }
    return null;
  }, []);

  /** Construye un mapa ownerId → { name, type } para todos los items */
  const buildOwnerMap = useCallback((): Map<string, { name: string; type: 'character' | 'npc' }> => {
    const map = new Map<string, { name: string; type: 'character' | 'npc' }>();
    const chars = db.getAllCharacters();
    if (chars.success && chars.data) {
      chars.data.forEach(c => map.set(c.id, { name: c.name, type: 'character' }));
    }
    const npcs = db.getAllNPCs();
    if (npcs.success && npcs.data) {
      npcs.data.forEach(n => map.set(n.id, { name: n.name, type: 'npc' }));
    }
    return map;
  }, []);

  return {
    ownerItems,
    isLoading,
    loadItemsForOwner,
    assignItem,
    unassignItem,
    resolveOwner,
    buildOwnerMap,
  };
}

/**
 * Hook para búsqueda global
 */
export function useGlobalSearch() {
  const [results, setResults] = useState<{
    characters: Character[];
    npcs: NPC[];
    locations: Location[];
    quests: Quest[];
    items: Item[];
  } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const search = useCallback((term: string) => {
    if (!term || term.length < 2) {
      setResults(null);
      return;
    }

    setIsSearching(true);
    const result = db.globalSearch(term);
    if (result.success && result.data) {
      setResults(result.data);
    }
    setIsSearching(false);
  }, []);

  const clearResults = useCallback(() => {
    setResults(null);
  }, []);

  return {
    results,
    isSearching,
    search,
    clearResults,
  };
}
