-- ============================================================================
-- ESQUEMA DE BASE DE DATOS: Crónicas del Éter y la Raíz
-- Sistema de Gestión de Campaña D&D - Local-First con SQLite
-- ============================================================================

-- ============================================================================
-- TABLAS PRINCIPALES
-- ============================================================================

-- Personajes Jugables (PCs)
CREATE TABLE IF NOT EXISTS characters (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    notes TEXT,                           -- Notas en formato Markdown
    image_url TEXT,
    image_base64 TEXT,                    -- Imagen almacenada como Base64
    tags TEXT,                            -- JSON array de tags
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_secret INTEGER DEFAULT 0,

    -- Información del jugador
    player_name TEXT NOT NULL,
    race TEXT NOT NULL,
    class TEXT NOT NULL,
    subclass TEXT,
    level INTEGER DEFAULT 1,
    experience INTEGER DEFAULT 0,
    background TEXT,
    alignment TEXT,

    -- Estadísticas (JSON)
    ability_scores TEXT NOT NULL,         -- JSON: {strength, dexterity, constitution, intelligence, wisdom, charisma}
    hit_points TEXT NOT NULL,             -- JSON: {current, maximum, temporary}
    armor_class INTEGER DEFAULT 10,
    proficiency_bonus INTEGER DEFAULT 2,

    -- Estado de campaña
    current_act TEXT DEFAULT 'act_1',     -- act_1, act_2, act_3
    evolution_path TEXT,                  -- Camino de evolución elegido
    philosophy_choice TEXT,               -- Elección filosófica

    -- Campos específicos del lore "Crónicas del Éter y la Raíz"
    glitch_state TEXT DEFAULT 'none',     -- none, minor, moderate, severe, critical
    corruption_types TEXT,                -- JSON array de tipos de corrupción
    transformation_state TEXT,            -- JSON para estado de transformación (Kaelen)
    spore_infection TEXT,                 -- JSON para infección de esporas (Lyra)
    fused_technology TEXT,                -- JSON para tecnología fusionada (Zephyr)
    hacking_ability TEXT,                 -- JSON para habilidades de hackeo (Tinker)
    contact_network TEXT,                 -- JSON para red de contactos (Vesper)

    -- Relaciones con facciones (JSON)
    faction_relations TEXT,

    -- Inventario
    special_items TEXT,                   -- JSON array de IDs de items especiales
    unlocked_abilities TEXT,              -- JSON array de habilidades desbloqueadas

    -- Arco narrativo (JSON)
    narrative_arc TEXT
);

-- NPCs
CREATE TABLE IF NOT EXISTS npcs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT,                           -- Título (Comandante, Maestra, etc.)
    description TEXT,
    notes TEXT,
    image_url TEXT,
    image_base64 TEXT,
    tags TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_secret INTEGER DEFAULT 0,

    -- Información básica
    race TEXT,
    occupation TEXT,
    npc_type TEXT DEFAULT 'neutral',      -- ally, enemy, neutral, quest_giver, merchant, informant, boss
    faction TEXT DEFAULT 'independent',

    -- Campaña
    associated_act TEXT DEFAULT 'act_1', -- Acto en que aparece/es relevante

    -- Ubicación
    current_location_id TEXT,
    home_location_id TEXT,

    -- Estadísticas
    challenge_rating REAL,
    hit_points INTEGER,
    armor_class INTEGER,

    -- Campos específicos del lore
    glitch_state TEXT DEFAULT 'none',
    corruption_types TEXT,
    is_glitch_resistant INTEGER DEFAULT 0,

    -- Modificaciones Hextech (JSON)
    hextech_modifications TEXT,

    -- Infección Zestodin (JSON)
    zestodin_infection TEXT,

    -- Personalidad (JSON arrays)
    personality TEXT,                     -- Rasgos de personalidad
    motivations TEXT,                     -- Motivaciones
    fears TEXT,
    secrets TEXT,

    -- Relaciones (JSON arrays de IDs)
    allies TEXT,
    enemies TEXT,

    -- Quests (JSON arrays de IDs)
    quests_given TEXT,
    quests_involved TEXT,

    -- Diálogos importantes (JSON)
    key_dialogues TEXT,

    -- Foreign keys
    FOREIGN KEY (current_location_id) REFERENCES locations(id),
    FOREIGN KEY (home_location_id) REFERENCES locations(id)
);

-- Locaciones
CREATE TABLE IF NOT EXISTS locations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    notes TEXT,
    image_url TEXT,
    image_base64 TEXT,
    tags TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_secret INTEGER DEFAULT 0,

    -- Información básica
    location_type TEXT NOT NULL,          -- ciudad, pueblo, dungeon, wilderness, subterranean, underwater, facility, sacred
    parent_location_id TEXT,              -- Para sub-locaciones
    child_location_ids TEXT,              -- JSON array de IDs de sub-locaciones

    -- Campaña
    recommended_level_min INTEGER DEFAULT 1,
    recommended_level_max INTEGER DEFAULT 20,
    associated_act TEXT DEFAULT 'act_1',

    -- Características físicas
    climate TEXT,
    terrain TEXT,
    population INTEGER,

    -- Campos específicos del lore "Crónicas del Éter y la Raíz"
    glitch_intensity TEXT DEFAULT 'none',
    is_glitch_zone INTEGER DEFAULT 0,
    glitch_effects TEXT,                  -- JSON array de efectos de Glitch

    -- Núcleos Hex (JSON)
    nucleos_hex_presence TEXT,            -- {hasNucleos, extractionActive, corruptionLevel}

    -- Red Ley (JSON)
    ley_line_connection TEXT,             -- {isConnected, signalStrength, canBeHacked}

    -- Zona de presión - Neothalassa (JSON)
    pressure_zone TEXT,                   -- {requiresSuit, pressureLevel, damagePerMinute}

    -- Zona de esporas - Colonia Mycelia (JSON)
    spore_zone TEXT,                      -- {sporeTypes, toxicityLevel, mycelialNetworkPresent}

    -- Facciones
    controlling_faction TEXT,
    present_factions TEXT,                -- JSON array

    -- Contenido
    points_of_interest TEXT,              -- JSON array de puntos de interés
    resident_npc_ids TEXT,                -- JSON array de IDs
    visiting_npc_ids TEXT,                -- JSON array de IDs
    available_quest_ids TEXT,             -- JSON array de IDs

    -- Peligros
    hazards TEXT,                         -- JSON array de efectos de zona
    enemy_types TEXT,                     -- JSON array de tipos de enemigos

    -- Secretos (JSON array)
    hidden_areas TEXT,

    -- Foreign key
    FOREIGN KEY (parent_location_id) REFERENCES locations(id)
);

-- Quests (Misiones)
CREATE TABLE IF NOT EXISTS quests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    notes TEXT,
    image_url TEXT,
    image_base64 TEXT,
    tags TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_secret INTEGER DEFAULT 0,

    -- Información básica
    quest_type TEXT DEFAULT 'secondary', -- main, secondary, optional, personal
    status TEXT DEFAULT 'available',      -- available, active, completed, failed, hidden
    quest_giver_id TEXT,

    -- Campaña
    associated_act TEXT DEFAULT 'act_1',
    recommended_level_min INTEGER DEFAULT 1,
    recommended_level_max INTEGER DEFAULT 20,

    -- Ubicaciones
    start_location_id TEXT,
    involved_location_ids TEXT,           -- JSON array de IDs

    -- Objetivos (JSON array)
    objectives TEXT,

    -- Entidades involucradas (JSON arrays de IDs)
    involved_npc_ids TEXT,
    involved_character_ids TEXT,

    -- Campos específicos del lore
    involves_glitch INTEGER DEFAULT 0,
    involves_hextech INTEGER DEFAULT 0,
    involves_abyssal INTEGER DEFAULT 0,
    involves_mycelia INTEGER DEFAULT 0,

    -- Decisiones morales (JSON array)
    moral_choices TEXT,

    -- Recompensas y consecuencias (JSON arrays)
    rewards TEXT,
    consequences TEXT,

    -- Prerequisitos (JSON)
    prerequisites TEXT,

    -- Desbloqueos (JSON array de IDs)
    unlocks_quest_ids TEXT,

    -- Timeline (JSON)
    timeline_position TEXT,

    -- Foreign keys
    FOREIGN KEY (quest_giver_id) REFERENCES npcs(id),
    FOREIGN KEY (start_location_id) REFERENCES locations(id)
);

-- Items
CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    notes TEXT,
    image_url TEXT,
    image_base64 TEXT,
    tags TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_secret INTEGER DEFAULT 0,

    -- Información básica
    item_type TEXT NOT NULL,              -- weapon, armor, potion, scroll, wand, ring, wondrous, hextech, memory, component, key, quest
    rarity TEXT DEFAULT 'common',         -- common, uncommon, rare, very_rare, legendary, artifact
    requires_attunement INTEGER DEFAULT 0,

    -- Estadísticas
    damage TEXT,                          -- Para armas
    armor_class_bonus INTEGER,            -- Para armaduras
    properties TEXT,                      -- JSON array de propiedades

    -- Campos específicos del lore
    is_hextech INTEGER DEFAULT 0,
    icor_content INTEGER,                 -- 0-100
    glitch_risk TEXT,

    -- Para items de personajes específicos (JSON)
    character_specific TEXT,

    -- Ubicación actual
    owner_id TEXT,
    location_id TEXT,

    -- Lore
    origin TEXT,
    history TEXT,
    related_quest_ids TEXT,               -- JSON array de IDs

    -- Foreign keys
    FOREIGN KEY (location_id) REFERENCES locations(id)
);

-- Estado de la Campaña
CREATE TABLE IF NOT EXISTS campaign_state (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    current_act TEXT DEFAULT 'act_1',
    current_phase TEXT,
    session_count INTEGER DEFAULT 0,
    last_session_date TEXT,

    -- Decisiones importantes (JSON array)
    major_decisions TEXT,

    -- Estado de rutas
    chosen_route TEXT,                    -- neothalassa, mycelia

    -- Estado de facciones (JSON object)
    faction_states TEXT,

    -- Estado del Glitch global
    global_glitch_level INTEGER DEFAULT 0,  -- 0-100
    glitch_zones TEXT,                    -- JSON array de IDs de locaciones

    -- Estado del Abismo
    abyssal_threat_level INTEGER DEFAULT 0, -- 0-100
    open_rifts INTEGER DEFAULT 0,

    -- Notas de sesión (JSON array)
    session_notes TEXT,

    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================================
-- TABLAS DE UNIÓN (Junction Tables) - Relaciones Muchos a Muchos
-- ============================================================================

-- Relación Character <-> Quest
CREATE TABLE IF NOT EXISTS character_quests (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    relation_type TEXT DEFAULT 'involved', -- involved, completed, failed, personal
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE,
    UNIQUE(character_id, quest_id)
);

-- Relación Character <-> NPC
CREATE TABLE IF NOT EXISTS character_npc_relations (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL,
    npc_id TEXT NOT NULL,
    relation_type TEXT DEFAULT 'neutral', -- ally, friend, neutral, enemy, mentor, rival, romantic, family
    relation_strength INTEGER DEFAULT 50,  -- 0-100
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (npc_id) REFERENCES npcs(id) ON DELETE CASCADE,
    UNIQUE(character_id, npc_id)
);

-- Relación Character <-> Location (historial de visitas)
CREATE TABLE IF NOT EXISTS character_locations (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL,
    location_id TEXT NOT NULL,
    visit_type TEXT DEFAULT 'visited',    -- visited, resides, originated
    first_visit_date TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
    UNIQUE(character_id, location_id, visit_type)
);

-- Relación NPC <-> Quest
CREATE TABLE IF NOT EXISTS npc_quests (
    id TEXT PRIMARY KEY,
    npc_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    role TEXT DEFAULT 'involved',          -- quest_giver, target, ally, enemy, involved
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (npc_id) REFERENCES npcs(id) ON DELETE CASCADE,
    FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE,
    UNIQUE(npc_id, quest_id)
);

-- Relación NPC <-> NPC (relaciones entre NPCs)
CREATE TABLE IF NOT EXISTS npc_relations (
    id TEXT PRIMARY KEY,
    npc_id_1 TEXT NOT NULL,
    npc_id_2 TEXT NOT NULL,
    relation_type TEXT DEFAULT 'neutral', -- ally, friend, neutral, enemy, rival, family, romantic, employer, servant
    relation_strength INTEGER DEFAULT 50,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (npc_id_1) REFERENCES npcs(id) ON DELETE CASCADE,
    FOREIGN KEY (npc_id_2) REFERENCES npcs(id) ON DELETE CASCADE,
    UNIQUE(npc_id_1, npc_id_2)
);

-- Relación Location <-> Quest
CREATE TABLE IF NOT EXISTS location_quests (
    id TEXT PRIMARY KEY,
    location_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    role TEXT DEFAULT 'involved',          -- start, end, involved, secret
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE CASCADE,
    FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE,
    UNIQUE(location_id, quest_id)
);

-- Relación Item <-> Character (inventario)
CREATE TABLE IF NOT EXISTS character_items (
    id TEXT PRIMARY KEY,
    character_id TEXT NOT NULL,
    item_id TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    is_equipped INTEGER DEFAULT 0,
    is_attuned INTEGER DEFAULT 0,
    acquired_date TEXT,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    UNIQUE(character_id, item_id)
);

-- Relación Item <-> Quest
CREATE TABLE IF NOT EXISTS item_quests (
    id TEXT PRIMARY KEY,
    item_id TEXT NOT NULL,
    quest_id TEXT NOT NULL,
    role TEXT DEFAULT 'reward',           -- reward, required, optional, key
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
    FOREIGN KEY (quest_id) REFERENCES quests(id) ON DELETE CASCADE,
    UNIQUE(item_id, quest_id)
);

-- Relación genérica de entidades (para relaciones flexibles)
CREATE TABLE IF NOT EXISTS entity_relations (
    id TEXT PRIMARY KEY,
    source_entity_id TEXT NOT NULL,
    source_entity_type TEXT NOT NULL,     -- character, npc, location, quest, item
    target_entity_id TEXT NOT NULL,
    target_entity_type TEXT NOT NULL,
    relation_type TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ============================================================================

-- Índices para búsquedas frecuentes
CREATE INDEX IF NOT EXISTS idx_characters_name ON characters(name);
CREATE INDEX IF NOT EXISTS idx_characters_faction ON characters(current_act);
CREATE INDEX IF NOT EXISTS idx_characters_glitch ON characters(glitch_state);

CREATE INDEX IF NOT EXISTS idx_npcs_name ON npcs(name);
CREATE INDEX IF NOT EXISTS idx_npcs_faction ON npcs(faction);
CREATE INDEX IF NOT EXISTS idx_npcs_type ON npcs(npc_type);
CREATE INDEX IF NOT EXISTS idx_npcs_location ON npcs(current_location_id);

CREATE INDEX IF NOT EXISTS idx_locations_name ON locations(name);
CREATE INDEX IF NOT EXISTS idx_locations_type ON locations(location_type);
CREATE INDEX IF NOT EXISTS idx_locations_act ON locations(associated_act);
CREATE INDEX IF NOT EXISTS idx_locations_parent ON locations(parent_location_id);

CREATE INDEX IF NOT EXISTS idx_quests_name ON quests(name);
CREATE INDEX IF NOT EXISTS idx_quests_status ON quests(status);
CREATE INDEX IF NOT EXISTS idx_quests_act ON quests(associated_act);
CREATE INDEX IF NOT EXISTS idx_quests_type ON quests(quest_type);

CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);
CREATE INDEX IF NOT EXISTS idx_items_type ON items(item_type);
CREATE INDEX IF NOT EXISTS idx_items_rarity ON items(rarity);
CREATE INDEX IF NOT EXISTS idx_items_owner ON items(owner_id);

-- Índices para tablas de unión
CREATE INDEX IF NOT EXISTS idx_char_quests_char ON character_quests(character_id);
CREATE INDEX IF NOT EXISTS idx_char_quests_quest ON character_quests(quest_id);

CREATE INDEX IF NOT EXISTS idx_char_npc_char ON character_npc_relations(character_id);
CREATE INDEX IF NOT EXISTS idx_char_npc_npc ON character_npc_relations(npc_id);

CREATE INDEX IF NOT EXISTS idx_npc_quests_npc ON npc_quests(npc_id);
CREATE INDEX IF NOT EXISTS idx_npc_quests_quest ON npc_quests(quest_id);

CREATE INDEX IF NOT EXISTS idx_loc_quests_loc ON location_quests(location_id);
CREATE INDEX IF NOT EXISTS idx_loc_quests_quest ON location_quests(quest_id);

CREATE INDEX IF NOT EXISTS idx_entity_rel_source ON entity_relations(source_entity_id, source_entity_type);
CREATE INDEX IF NOT EXISTS idx_entity_rel_target ON entity_relations(target_entity_id, target_entity_type);

-- ============================================================================
-- TRIGGERS PARA ACTUALIZACIÓN AUTOMÁTICA
-- ============================================================================

-- Trigger para actualizar updated_at en characters
CREATE TRIGGER IF NOT EXISTS update_characters_timestamp
AFTER UPDATE ON characters
BEGIN
    UPDATE characters SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger para actualizar updated_at en npcs
CREATE TRIGGER IF NOT EXISTS update_npcs_timestamp
AFTER UPDATE ON npcs
BEGIN
    UPDATE npcs SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger para actualizar updated_at en locations
CREATE TRIGGER IF NOT EXISTS update_locations_timestamp
AFTER UPDATE ON locations
BEGIN
    UPDATE locations SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger para actualizar updated_at en quests
CREATE TRIGGER IF NOT EXISTS update_quests_timestamp
AFTER UPDATE ON quests
BEGIN
    UPDATE quests SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger para actualizar updated_at en items
CREATE TRIGGER IF NOT EXISTS update_items_timestamp
AFTER UPDATE ON items
BEGIN
    UPDATE items SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger para actualizar updated_at en campaign_state
CREATE TRIGGER IF NOT EXISTS update_campaign_timestamp
AFTER UPDATE ON campaign_state
BEGIN
    UPDATE campaign_state SET updated_at = datetime('now') WHERE id = NEW.id;
END;
