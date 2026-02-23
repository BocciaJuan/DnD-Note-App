/**
 * DatabaseManager - Gestor de Base de Datos Local-First con SQL.js
 *
 * Este módulo proporciona una capa de abstracción sobre SQL.js para
 * gestionar la persistencia de datos de la campaña "Crónicas del Éter y la Raíz".
 *
 * Características:
 * - Almacenamiento local en IndexedDB
 * - Sincronización automática
 * - Operaciones CRUD para todas las entidades
 * - Soporte para relaciones muchos a muchos
 */

import { v4 as uuidv4 } from 'uuid';
import {
  Character,
  NPC,
  Location,
  Quest,
  Item,
  CampaignState,
  DBQueryResult,
  FilterOptions,
} from '../models/types';

// Tipos para sql.js - usamos 'any' para evitar conflictos de tipos con la librería
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SqlJsDatabase = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SqlJsStatic = any;

// Nombre de la base de datos en IndexedDB
const DB_NAME = 'cronicas_del_eter_db';
const DB_STORE_NAME = 'database';

// Versión del seed - incrementar cuando se actualicen los datos de seed
// para forzar un resetAndSeed automático en todos los clientes
const SEED_VERSION = 6;
const SEED_VERSION_KEY = 'cronicas_seed_version';

// SQL para crear el esquema (importado del archivo schema.sql)
import schemaSQL from './schema.sql?raw';

/**
 * Clase singleton para gestionar la base de datos
 */
class DatabaseManager {
  private static instance: DatabaseManager;
  private db: SqlJsDatabase | null = null;
  private SQL: SqlJsStatic | null = null;
  private isInitialized: boolean = false;
  private initPromise: Promise<void> | null = null;

  private constructor() {}

  /**
   * Carga sql.js desde CDN para evitar problemas de bundling
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async loadSqlJs(): Promise<any> {
    // Si ya está cargado globalmente, usarlo
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if ((window as any).initSqlJs) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return (window as any).initSqlJs;
    }

    // Cargar el script desde CDN
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.13.0/sql-wasm.min.js';
      script.async = true;

      script.onload = () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const initSqlJs = (window as any).initSqlJs;
        if (initSqlJs) {
          resolve(initSqlJs);
        } else {
          reject(new Error('sql.js no se cargó correctamente desde CDN'));
        }
      };

      script.onerror = () => {
        reject(new Error('Error al cargar sql.js desde CDN'));
      };

      document.head.appendChild(script);
    });
  }

  /**
   * Obtiene la instancia singleton del DatabaseManager
   */
  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  /**
   * Inicializa la base de datos
   */
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this._doInitialize();
    await this.initPromise;
  }

  private async _doInitialize(): Promise<void> {
    try {
      // Cargar sql.js desde CDN para evitar problemas de bundling con Vite
      const initSqlJs = await this.loadSqlJs();

      // Inicializar SQL.js con el archivo WASM
      // Primero intentamos cargar desde local (public/), si falla usamos CDN
      this.SQL = await initSqlJs({
        locateFile: (file: string) => {
          // Usar el archivo WASM local de la carpeta public
          return `/${file}`;
        },
      });

      // Intentar cargar base de datos existente desde IndexedDB
      const savedDb = await this.loadFromIndexedDB();

      if (savedDb) {
        this.db = new this.SQL.Database(savedDb);
        console.log('Base de datos cargada desde IndexedDB');
      } else {
        // Crear nueva base de datos
        this.db = new this.SQL.Database();
        // Ejecutar esquema
        this.db.run(schemaSQL);
        console.log('Nueva base de datos creada con esquema');
      }

      this.isInitialized = true;
      console.log('DatabaseManager inicializado correctamente');
    } catch (error) {
      console.error('Error al inicializar DatabaseManager:', error);
      throw error;
    }
  }

  /**
   * Guarda la base de datos en IndexedDB
   */
  public async saveToIndexedDB(): Promise<void> {
    if (!this.db) return;

    const data = this.db.export();
    const buffer = new Uint8Array(data);

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onerror = () => reject(request.error);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
          db.createObjectStore(DB_STORE_NAME);
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(DB_STORE_NAME, 'readwrite');
        const store = transaction.objectStore(DB_STORE_NAME);

        const putRequest = store.put(buffer, 'database');
        putRequest.onsuccess = () => {
          db.close();
          resolve();
        };
        putRequest.onerror = () => reject(putRequest.error);
      };
    });
  }

  /**
   * Carga la base de datos desde IndexedDB
   */
  private async loadFromIndexedDB(): Promise<Uint8Array | null> {
    return new Promise((resolve) => {
      const request = indexedDB.open(DB_NAME, 1);

      request.onerror = () => resolve(null);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(DB_STORE_NAME)) {
          db.createObjectStore(DB_STORE_NAME);
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        const transaction = db.transaction(DB_STORE_NAME, 'readonly');
        const store = transaction.objectStore(DB_STORE_NAME);

        const getRequest = store.get('database');
        getRequest.onsuccess = () => {
          db.close();
          resolve(getRequest.result || null);
        };
        getRequest.onerror = () => {
          db.close();
          resolve(null);
        };
      };
    });
  }

  /**
   * Ejecuta una consulta SQL y devuelve los resultados
   */
  private executeQuery<T>(sql: string, params: unknown[] = []): T[] {
    if (!this.db) throw new Error('Base de datos no inicializada');

    try {
      const stmt = this.db.prepare(sql);
      if (params.length > 0) {
        stmt.bind(params);
      }

      const results: T[] = [];
      while (stmt.step()) {
        const row = stmt.getAsObject();
        results.push(row as T);
      }
      stmt.free();
      return results;
    } catch (error) {
      console.error('Error ejecutando query:', sql, error);
      throw error;
    }
  }

  /**
   * Ejecuta una sentencia SQL sin retorno
   */
  private executeRun(sql: string, params: unknown[] = []): void {
    if (!this.db) throw new Error('Base de datos no inicializada');

    try {
      this.db.run(sql, params);
    } catch (error) {
      console.error('Error ejecutando run:', sql, error);
      throw error;
    }
  }

  // ============================================================================
  // HELPERS - Serialización/Deserialización
  // ============================================================================

  /**
   * Convierte un objeto a formato de fila de base de datos
   * Filtra campos que no existen en el schema SQL (como entityType)
   */
  private serializeEntity(entity: Record<string, unknown>): Record<string, unknown> {
    // Campos a excluir porque no existen en el schema SQL
    const excludeFields = ['entityType', 'hasNucleos'];

    // Campos que en el modelo TS son objetos pero en SQL están aplanados en columnas separadas
    const flattenFields: Record<string, Record<string, string>> = {
      recommendedLevel: {
        min: 'recommended_level_min',
        max: 'recommended_level_max',
      },
    };

    const serialized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(entity)) {
      // Saltar campos que no existen en el schema
      if (excludeFields.includes(key)) {
        continue;
      }

      // Aplanar campos compuestos a columnas separadas
      if (flattenFields[key]) {
        const mapping = flattenFields[key];
        if (value && typeof value === 'object') {
          const obj = value as Record<string, unknown>;
          for (const [subKey, columnName] of Object.entries(mapping)) {
            serialized[columnName] = obj[subKey] ?? null;
          }
        } else {
          for (const columnName of Object.values(mapping)) {
            serialized[columnName] = null;
          }
        }
        continue;
      }

      if (value === undefined) {
        serialized[this.camelToSnake(key)] = null;
      } else if (typeof value === 'object' && value !== null) {
        serialized[this.camelToSnake(key)] = JSON.stringify(value);
      } else {
        serialized[this.camelToSnake(key)] = value;
      }
    }
    return serialized;
  }

  /**
   * Convierte una fila de base de datos a objeto
   */
  private deserializeEntity<T>(row: Record<string, unknown>, jsonFields: string[] = []): T {
    // Columnas SQL que se deben reagrupar en un objeto compuesto en el modelo TS
    const compositeFields: Record<string, { targetKey: string; subKey: string }> = {
      recommended_level_min: { targetKey: 'recommendedLevel', subKey: 'min' },
      recommended_level_max: { targetKey: 'recommendedLevel', subKey: 'max' },
    };

    const deserialized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(row)) {
      // Reagrupar columnas aplanadas en objetos compuestos
      if (compositeFields[key]) {
        const { targetKey, subKey } = compositeFields[key];
        if (!deserialized[targetKey]) {
          deserialized[targetKey] = {};
        }
        (deserialized[targetKey] as Record<string, unknown>)[subKey] = value;
        continue;
      }

      const camelKey = this.snakeToCamel(key);
      if (jsonFields.includes(camelKey) && typeof value === 'string') {
        try {
          deserialized[camelKey] = JSON.parse(value);
        } catch {
          deserialized[camelKey] = value;
        }
      } else {
        deserialized[camelKey] = value;
      }
    }
    return deserialized as T;
  }

  private camelToSnake(str: string): string {
    // Handle consecutive uppercase letters (acronyms like NPC, ID) correctly
    // e.g. "involvedNPCIds" → "involved_npc_ids", not "involved_n_p_c_ids"
    return str
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')  // Split before the last uppercase in a run followed by lowercase
      .replace(/([a-z\d])([A-Z])/g, '$1_$2')       // Split lowercase/digit followed by uppercase
      .toLowerCase();
  }

  private snakeToCamel(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  // ============================================================================
  // CHARACTERS CRUD
  // ============================================================================

  private readonly characterJsonFields = [
    'tags', 'abilityScores', 'hitPoints', 'corruptionTypes', 'transformationState',
    'sporeInfection', 'fusedTechnology', 'hackingAbility', 'contactNetwork',
    'factionRelations', 'specialItems', 'unlockedAbilities', 'narrativeArc'
  ];

  public getAllCharacters(): DBQueryResult<Character[]> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM characters ORDER BY updated_at DESC');
      const characters = rows.map(row => this.deserializeEntity<Character>(row, this.characterJsonFields));
      return { success: true, data: characters };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public getCharacter(id: string): DBQueryResult<Character> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM characters WHERE id = ?', [id]);
      if (rows.length === 0) {
        return { success: false, error: 'Personaje no encontrado' };
      }
      const character = this.deserializeEntity<Character>(rows[0], this.characterJsonFields);
      return { success: true, data: character };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async createCharacter(character: Omit<Character, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBQueryResult<Character>> {
    try {
      const id = (character as Record<string, unknown>).id as string || uuidv4();
      const now = new Date().toISOString();
      const fullCharacter = {
        ...character,
        id,
        entityType: 'character',
        createdAt: now,
        updatedAt: now,
      };

      const serialized = this.serializeEntity(fullCharacter as Record<string, unknown>);
      const columns = Object.keys(serialized);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(serialized);

      this.executeRun(
        `INSERT INTO characters (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );

      await this.saveToIndexedDB();
      return this.getCharacter(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async updateCharacter(id: string, updates: Partial<Character>): Promise<DBQueryResult<Character>> {
    try {
      const existing = this.getCharacter(id);
      if (!existing.success) return existing;

      const updatedCharacter = {
        ...existing.data,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const serialized = this.serializeEntity(updatedCharacter as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE characters SET ${setClauses} WHERE id = ?`,
        [...values, id]
      );

      await this.saveToIndexedDB();
      return this.getCharacter(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async deleteCharacter(id: string): Promise<DBQueryResult<void>> {
    try {
      this.executeRun('DELETE FROM characters WHERE id = ?', [id]);
      await this.saveToIndexedDB();
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // NPCs CRUD
  // ============================================================================

  private readonly npcJsonFields = [
    'tags', 'corruptionTypes', 'hextechModifications', 'zestodinInfection',
    'personality', 'motivations', 'fears', 'secrets', 'allies', 'enemies',
    'questsGiven', 'questsInvolved', 'keyDialogues'
  ];

  public getAllNPCs(filter?: FilterOptions): DBQueryResult<NPC[]> {
    try {
      let sql = 'SELECT * FROM npcs WHERE 1=1';
      const params: unknown[] = [];

      if (filter?.faction) {
        sql += ' AND faction = ?';
        params.push(filter.faction);
      }
      if (filter?.searchTerm) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${filter.searchTerm}%`, `%${filter.searchTerm}%`);
      }
      if (filter?.act) {
        sql += ' AND associated_act = ?';
        params.push(filter.act);
      }
      if (filter?.isSecret !== undefined) {
        sql += ' AND is_secret = ?';
        params.push(filter.isSecret ? 1 : 0);
      }

      sql += ' ORDER BY updated_at DESC';

      const rows = this.executeQuery<Record<string, unknown>>(sql, params);
      const npcs = rows.map(row => this.deserializeEntity<NPC>(row, this.npcJsonFields));
      return { success: true, data: npcs };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public getNPC(id: string): DBQueryResult<NPC> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM npcs WHERE id = ?', [id]);
      if (rows.length === 0) {
        return { success: false, error: 'NPC no encontrado' };
      }
      const npc = this.deserializeEntity<NPC>(rows[0], this.npcJsonFields);
      return { success: true, data: npc };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async createNPC(npc: Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBQueryResult<NPC>> {
    try {
      const id = (npc as Record<string, unknown>).id as string || uuidv4();
      const now = new Date().toISOString();
      const fullNPC = {
        ...npc,
        id,
        entityType: 'npc',
        createdAt: now,
        updatedAt: now,
      };

      const serialized = this.serializeEntity(fullNPC as Record<string, unknown>);
      const columns = Object.keys(serialized);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(serialized);

      this.executeRun(
        `INSERT INTO npcs (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );

      await this.saveToIndexedDB();
      return this.getNPC(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async updateNPC(id: string, updates: Partial<NPC>): Promise<DBQueryResult<NPC>> {
    try {
      const existing = this.getNPC(id);
      if (!existing.success) return existing;

      const updatedNPC = {
        ...existing.data,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const serialized = this.serializeEntity(updatedNPC as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE npcs SET ${setClauses} WHERE id = ?`,
        [...values, id]
      );

      await this.saveToIndexedDB();
      return this.getNPC(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async deleteNPC(id: string): Promise<DBQueryResult<void>> {
    try {
      this.executeRun('DELETE FROM npcs WHERE id = ?', [id]);
      await this.saveToIndexedDB();
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // LOCATIONS CRUD
  // ============================================================================

  private readonly locationJsonFields = [
    'tags', 'childLocationIds', 'glitchEffects',
    'nucleosHexPresence', 'leyLineConnection', 'pressureZone', 'sporeZone',
    'presentFactions', 'pointsOfInterest', 'residentNPCIds', 'visitingNPCIds',
    'availableQuestIds', 'hazards', 'enemyTypes', 'hiddenAreas'
  ];

  public getAllLocations(filter?: FilterOptions): DBQueryResult<Location[]> {
    try {
      let sql = 'SELECT * FROM locations WHERE 1=1';
      const params: unknown[] = [];

      if (filter?.locationType) {
        sql += ' AND location_type = ?';
        params.push(filter.locationType);
      }
      if (filter?.act) {
        sql += ' AND associated_act = ?';
        params.push(filter.act);
      }
      if (filter?.searchTerm) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${filter.searchTerm}%`, `%${filter.searchTerm}%`);
      }

      sql += ' ORDER BY updated_at DESC';

      const rows = this.executeQuery<Record<string, unknown>>(sql, params);
      const locations = rows.map(row => this.deserializeEntity<Location>(row, this.locationJsonFields));
      return { success: true, data: locations };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public getLocation(id: string): DBQueryResult<Location> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM locations WHERE id = ?', [id]);
      if (rows.length === 0) {
        return { success: false, error: 'Locación no encontrada' };
      }
      const location = this.deserializeEntity<Location>(rows[0], this.locationJsonFields);
      return { success: true, data: location };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async createLocation(location: Omit<Location, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBQueryResult<Location>> {
    try {
      const id = (location as Record<string, unknown>).id as string || uuidv4();
      const now = new Date().toISOString();
      const fullLocation = {
        ...location,
        id,
        entityType: 'location',
        createdAt: now,
        updatedAt: now,
      };

      const serialized = this.serializeEntity(fullLocation as Record<string, unknown>);
      const columns = Object.keys(serialized);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(serialized);

      this.executeRun(
        `INSERT INTO locations (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );

      await this.saveToIndexedDB();
      return this.getLocation(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async updateLocation(id: string, updates: Partial<Location>): Promise<DBQueryResult<Location>> {
    try {
      const existing = this.getLocation(id);
      if (!existing.success) return existing;

      const updatedLocation = {
        ...existing.data,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const serialized = this.serializeEntity(updatedLocation as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE locations SET ${setClauses} WHERE id = ?`,
        [...values, id]
      );

      await this.saveToIndexedDB();
      return this.getLocation(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async deleteLocation(id: string): Promise<DBQueryResult<void>> {
    try {
      this.executeRun('DELETE FROM locations WHERE id = ?', [id]);
      await this.saveToIndexedDB();
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // QUESTS CRUD
  // ============================================================================

  private readonly questJsonFields = [
    'tags', 'involvedLocationIds', 'objectives',
    'involvedNPCIds', 'involvedCharacterIds', 'moralChoices', 'rewards',
    'consequences', 'prerequisites', 'unlocksQuestIds', 'timelinePosition'
  ];

  public getAllQuests(filter?: FilterOptions): DBQueryResult<Quest[]> {
    try {
      let sql = 'SELECT * FROM quests WHERE 1=1';
      const params: unknown[] = [];

      if (filter?.questStatus) {
        sql += ' AND status = ?';
        params.push(filter.questStatus);
      }
      if (filter?.act) {
        sql += ' AND associated_act = ?';
        params.push(filter.act);
      }
      if (filter?.searchTerm) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${filter.searchTerm}%`, `%${filter.searchTerm}%`);
      }

      sql += ' ORDER BY updated_at DESC';

      const rows = this.executeQuery<Record<string, unknown>>(sql, params);
      const quests = rows.map(row => this.deserializeEntity<Quest>(row, this.questJsonFields));
      return { success: true, data: quests };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public getQuest(id: string): DBQueryResult<Quest> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM quests WHERE id = ?', [id]);
      if (rows.length === 0) {
        return { success: false, error: 'Quest no encontrada' };
      }
      const quest = this.deserializeEntity<Quest>(rows[0], this.questJsonFields);
      return { success: true, data: quest };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async createQuest(quest: Omit<Quest, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBQueryResult<Quest>> {
    try {
      const id = (quest as Record<string, unknown>).id as string || uuidv4();
      const now = new Date().toISOString();
      const fullQuest = {
        ...quest,
        id,
        entityType: 'quest',
        createdAt: now,
        updatedAt: now,
      };

      const serialized = this.serializeEntity(fullQuest as Record<string, unknown>);
      const columns = Object.keys(serialized);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(serialized);

      this.executeRun(
        `INSERT INTO quests (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );

      await this.saveToIndexedDB();
      return this.getQuest(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async updateQuest(id: string, updates: Partial<Quest>): Promise<DBQueryResult<Quest>> {
    try {
      const existing = this.getQuest(id);
      if (!existing.success) return existing;

      const updatedQuest = {
        ...existing.data,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const serialized = this.serializeEntity(updatedQuest as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE quests SET ${setClauses} WHERE id = ?`,
        [...values, id]
      );

      await this.saveToIndexedDB();
      return this.getQuest(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async deleteQuest(id: string): Promise<DBQueryResult<void>> {
    try {
      this.executeRun('DELETE FROM quests WHERE id = ?', [id]);
      await this.saveToIndexedDB();
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // ITEMS CRUD
  // ============================================================================

  private readonly itemJsonFields = [
    'tags', 'properties', 'characterSpecific', 'relatedQuestIds'
  ];

  public getAllItems(filter?: FilterOptions): DBQueryResult<Item[]> {
    try {
      let sql = 'SELECT * FROM items WHERE 1=1';
      const params: unknown[] = [];

      if (filter?.searchTerm) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${filter.searchTerm}%`, `%${filter.searchTerm}%`);
      }

      sql += ' ORDER BY updated_at DESC';

      const rows = this.executeQuery<Record<string, unknown>>(sql, params);
      const items = rows.map(row => this.deserializeEntity<Item>(row, this.itemJsonFields));
      return { success: true, data: items };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public getItem(id: string): DBQueryResult<Item> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM items WHERE id = ?', [id]);
      if (rows.length === 0) {
        return { success: false, error: 'Item no encontrado' };
      }
      const item = this.deserializeEntity<Item>(rows[0], this.itemJsonFields);
      return { success: true, data: item };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async createItem(item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>): Promise<DBQueryResult<Item>> {
    try {
      const id = (item as Record<string, unknown>).id as string || uuidv4();
      const now = new Date().toISOString();
      const fullItem = {
        ...item,
        id,
        entityType: 'item',
        createdAt: now,
        updatedAt: now,
      };

      const serialized = this.serializeEntity(fullItem as Record<string, unknown>);
      const columns = Object.keys(serialized);
      const placeholders = columns.map(() => '?').join(', ');
      const values = Object.values(serialized);

      this.executeRun(
        `INSERT INTO items (${columns.join(', ')}) VALUES (${placeholders})`,
        values
      );

      await this.saveToIndexedDB();
      return this.getItem(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async updateItem(id: string, updates: Partial<Item>): Promise<DBQueryResult<Item>> {
    try {
      const existing = this.getItem(id);
      if (!existing.success) return existing;

      const updatedItem = {
        ...existing.data,
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const serialized = this.serializeEntity(updatedItem as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE items SET ${setClauses} WHERE id = ?`,
        [...values, id]
      );

      await this.saveToIndexedDB();
      return this.getItem(id);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  public async deleteItem(id: string): Promise<DBQueryResult<void>> {
    try {
      this.executeRun('DELETE FROM items WHERE id = ?', [id]);
      await this.saveToIndexedDB();
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // CAMPAIGN STATE
  // ============================================================================

  private readonly campaignStateJsonFields = [
    'majorDecisions', 'factionStates', 'glitchZones', 'sessionNotes'
  ];

  public async getCampaignState(): Promise<DBQueryResult<CampaignState>> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>('SELECT * FROM campaign_state LIMIT 1');
      if (rows.length === 0) {
        // Crear estado inicial
        return this.createInitialCampaignState();
      }
      const state = this.deserializeEntity<CampaignState>(rows[0], this.campaignStateJsonFields);
      return { success: true, data: state };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  private async createInitialCampaignState(): Promise<DBQueryResult<CampaignState>> {
    const initialState: CampaignState = {
      id: uuidv4(),
      name: 'Crónicas del Éter y la Raíz',
      description: 'Campaña de D&D 5e - Tecno-Fantasía Gótica',
      currentAct: 'act_1',
      currentPhase: 'Introducción',
      sessionCount: 0,
      lastSessionDate: new Date().toISOString(),
      majorDecisions: [],
      factionStates: {
        aether_dyne: { power: 80, relationToParty: 'neutral', majorEvents: [] },
        corona: { power: 60, relationToParty: 'neutral', majorEvents: [] },
        resistencia: { power: 30, relationToParty: 'neutral', majorEvents: [] },
        guardianes: { power: 40, relationToParty: 'neutral', majorEvents: [] },
        branquiales: { power: 50, relationToParty: 'neutral', majorEvents: [] },
        miconidos: { power: 45, relationToParty: 'neutral', majorEvents: [] },
        vane_loyalists: { power: 35, relationToParty: 'neutral', majorEvents: [] },
        alaric_loyalists: { power: 35, relationToParty: 'neutral', majorEvents: [] },
        independent: { power: 20, relationToParty: 'neutral', majorEvents: [] },
      },
      globalGlitchLevel: 15,
      glitchZones: [],
      abyssalThreatLevel: 5,
      openRifts: 0,
      sessionNotes: [],
    };

    const serialized = this.serializeEntity(initialState as unknown as Record<string, unknown>);
    const columns = Object.keys(serialized);
    const placeholders = columns.map(() => '?').join(', ');
    const values = Object.values(serialized);

    this.executeRun(
      `INSERT INTO campaign_state (${columns.join(', ')}) VALUES (${placeholders})`,
      values
    );

    await this.saveToIndexedDB();
    return { success: true, data: initialState };
  }

  public async saveCampaignState(state: Partial<CampaignState>): Promise<DBQueryResult<CampaignState>> {
    try {
      const existing = await this.getCampaignState();
      if (!existing.success || !existing.data) {
        return { success: false, error: 'No se pudo obtener el estado de campaña' };
      }

      const updatedState = {
        ...existing.data,
        ...state,
      };

      const serialized = this.serializeEntity(updatedState as unknown as Record<string, unknown>);
      const setClauses = Object.keys(serialized)
        .filter(k => k !== 'id')
        .map(k => `${k} = ?`)
        .join(', ');
      const values = Object.entries(serialized)
        .filter(([k]) => k !== 'id')
        .map(([, v]) => v);

      this.executeRun(
        `UPDATE campaign_state SET ${setClauses} WHERE id = ?`,
        [...values, existing.data.id]
      );

      await this.saveToIndexedDB();
      return this.getCampaignState();
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // GLOBAL SEARCH
  // ============================================================================

  public globalSearch(searchTerm: string): DBQueryResult<{
    characters: Character[];
    npcs: NPC[];
    locations: Location[];
    quests: Quest[];
    items: Item[];
  }> {
    try {
      const term = `%${searchTerm}%`;

      const characters = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM characters WHERE name LIKE ? OR description LIKE ? LIMIT 10',
        [term, term]
      ).map(row => this.deserializeEntity<Character>(row, this.characterJsonFields));

      const npcs = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM npcs WHERE name LIKE ? OR description LIKE ? OR title LIKE ? LIMIT 10',
        [term, term, term]
      ).map(row => this.deserializeEntity<NPC>(row, this.npcJsonFields));

      const locations = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM locations WHERE name LIKE ? OR description LIKE ? LIMIT 10',
        [term, term]
      ).map(row => this.deserializeEntity<Location>(row, this.locationJsonFields));

      const quests = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM quests WHERE name LIKE ? OR description LIKE ? LIMIT 10',
        [term, term]
      ).map(row => this.deserializeEntity<Quest>(row, this.questJsonFields));

      const items = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM items WHERE name LIKE ? OR description LIKE ? LIMIT 10',
        [term, term]
      ).map(row => this.deserializeEntity<Item>(row, this.itemJsonFields));

      return {
        success: true,
        data: { characters, npcs, locations, quests, items },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // SEEDING - Poblar base de datos con datos iniciales
  // ============================================================================

  /**
   * Verifica si la base de datos ya tiene datos
   */
  public hasData(): boolean {
    try {
      const characters = this.executeQuery<{ count: number }>('SELECT COUNT(*) as count FROM characters');
      const npcs = this.executeQuery<{ count: number }>('SELECT COUNT(*) as count FROM npcs');
      const locations = this.executeQuery<{ count: number }>('SELECT COUNT(*) as count FROM locations');
      const quests = this.executeQuery<{ count: number }>('SELECT COUNT(*) as count FROM quests');
      return (characters[0]?.count || 0) > 0
        && (npcs[0]?.count || 0) > 0
        && (locations[0]?.count || 0) > 0
        && (quests[0]?.count || 0) > 0;
    } catch {
      return false;
    }
  }

  /**
   * Verifica si el seed necesita actualizarse comparando la versión guardada
   */
  public needsSeedUpdate(): boolean {
    try {
      const savedVersion = parseInt(localStorage.getItem(SEED_VERSION_KEY) || '0', 10);
      return savedVersion < SEED_VERSION;
    } catch {
      return true;
    }
  }

  /**
   * Marca la versión actual del seed como aplicada
   */
  private saveSeedVersion(): void {
    try {
      localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
    } catch {
      // localStorage no disponible, ignorar
    }
  }

  /**
   * Marca la versión del seed como aplicada sin hacer reseed.
   * Usar cuando hay datos del usuario que no queremos destruir.
   */
  public markSeedVersionApplied(): void {
    this.saveSeedVersion();
  }

  /**
   * Pobla la base de datos con los datos de seed de la campaña
   */
  public async seedDatabase(): Promise<DBQueryResult<{
    characters: number;
    npcs: number;
    locations: number;
    quests: number;
    items: number;
  }>> {
    try {
      // Importar datos de seed (los exports se llaman CHARACTERS, NPCS, etc. en mayúsculas)
      const { CHARACTERS, NPCS, LOCATIONS, QUESTS, ITEMS } = await import('./seedData');

      let charactersCount = 0;
      let npcsCount = 0;
      let locationsCount = 0;
      let questsCount = 0;
      let itemsCount = 0;

      // Insertar personajes
      for (const character of CHARACTERS) {
        const result = await this.createCharacter(character as Omit<Character, 'id' | 'createdAt' | 'updatedAt'>);
        if (result.success) charactersCount++;
      }

      // Insertar NPCs
      for (const npc of NPCS) {
        const result = await this.createNPC(npc as Omit<NPC, 'id' | 'createdAt' | 'updatedAt'>);
        if (result.success) npcsCount++;
      }

      // Insertar locaciones
      for (const location of LOCATIONS) {
        const result = await this.createLocation(location as Omit<Location, 'id' | 'createdAt' | 'updatedAt'>);
        if (result.success) locationsCount++;
      }

      // Insertar quests
      for (const quest of QUESTS) {
        const result = await this.createQuest(quest as Omit<Quest, 'id' | 'createdAt' | 'updatedAt'>);
        if (result.success) questsCount++;
      }

      // Insertar items
      for (const item of ITEMS) {
        const result = await this.createItem(item as Omit<Item, 'id' | 'createdAt' | 'updatedAt'>);
        if (result.success) itemsCount++;
      }

      // Crear estado inicial de campaña
      await this.getCampaignState();

      await this.saveToIndexedDB();
      this.saveSeedVersion();

      return {
        success: true,
        data: {
          characters: charactersCount,
          npcs: npcsCount,
          locations: locationsCount,
          quests: questsCount,
          items: itemsCount,
        },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  // ============================================================================
  // ITEM OWNERSHIP
  // ============================================================================

  /**
   * Obtiene todos los items que pertenecen a un dueño (personaje o NPC)
   */
  public getItemsByOwner(ownerId: string): DBQueryResult<Item[]> {
    try {
      const rows = this.executeQuery<Record<string, unknown>>(
        'SELECT * FROM items WHERE owner_id = ? ORDER BY name ASC',
        [ownerId]
      );
      const items = rows.map(row => this.deserializeEntity<Item>(row, this.itemJsonFields));
      return { success: true, data: items };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Asigna un item a un nuevo dueño. Pass null para desasignar.
   * Si el item ya tenía dueño, se transfiere automáticamente.
   */
  public async assignItemOwner(
    itemId: string,
    newOwnerId: string | null
  ): Promise<DBQueryResult<Item>> {
    try {
      const existing = this.getItem(itemId);
      if (!existing.success) return existing;

      this.executeRun(
        "UPDATE items SET owner_id = ?, updated_at = datetime('now') WHERE id = ?",
        [newOwnerId, itemId]
      );

      await this.saveToIndexedDB();
      return this.getItem(itemId);
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Aplica migraciones de schema sin destruir datos existentes.
   * Agrega columnas faltantes a tablas existentes via ALTER TABLE.
   */
  public migrateSchema(): void {
    // Definir migraciones: cada una agrega una columna si no existe
    const migrations: Array<{ table: string; column: string; definition: string }> = [
      // v5: NPC associated_act
      { table: 'npcs', column: 'associated_act', definition: "TEXT DEFAULT 'act_1'" },
    ];

    for (const migration of migrations) {
      try {
        // Verificar si la columna ya existe
        const columns = this.executeQuery<{ name: string }>(
          `PRAGMA table_info(${migration.table})`
        );
        const exists = columns.some(col => col.name === migration.column);
        if (!exists) {
          this.executeRun(
            `ALTER TABLE ${migration.table} ADD COLUMN ${migration.column} ${migration.definition}`
          );
          console.log(`✅ Migración: ${migration.table}.${migration.column} agregada`);
        }
      } catch (error) {
        console.warn(`⚠️ Migración fallida para ${migration.table}.${migration.column}:`, error);
      }
    }
  }

  /**
   * Resetea la base de datos completamente y la repuebla.
   * DROP + CREATE para garantizar schema actualizado.
   */
  public async resetAndSeed(): Promise<DBQueryResult<{
    characters: number;
    npcs: number;
    locations: number;
    quests: number;
    items: number;
  }>> {
    try {
      if (!this.db) throw new Error('Base de datos no inicializada');

      // DROP todas las tablas y recrear desde schema
      // Primero dropear tablas de unión (por foreign keys)
      const junctionTables = [
        'character_quests', 'character_npc_relations', 'character_locations',
        'npc_quests', 'npc_relations', 'location_quests', 'character_items',
        'item_quests', 'entity_relations',
      ];
      for (const table of junctionTables) {
        try { this.executeRun(`DROP TABLE IF EXISTS ${table}`); } catch { /* ignore */ }
      }

      // Dropear tablas principales
      const mainTables = ['campaign_state', 'items', 'quests', 'locations', 'npcs', 'characters'];
      for (const table of mainTables) {
        try { this.executeRun(`DROP TABLE IF EXISTS ${table}`); } catch { /* ignore */ }
      }

      // Dropear triggers
      const triggers = [
        'update_characters_timestamp', 'update_npcs_timestamp',
        'update_locations_timestamp', 'update_quests_timestamp',
        'update_items_timestamp', 'update_campaign_timestamp',
      ];
      for (const trigger of triggers) {
        try { this.executeRun(`DROP TRIGGER IF EXISTS ${trigger}`); } catch { /* ignore */ }
      }

      // Recrear schema completo desde el archivo SQL
      this.db.run(schemaSQL);
      console.log('✅ Schema recreado desde schema.sql');

      // Repoblar
      return this.seedDatabase();
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }
}

// Exportar instancia singleton
export const db = DatabaseManager.getInstance();
export default DatabaseManager;
