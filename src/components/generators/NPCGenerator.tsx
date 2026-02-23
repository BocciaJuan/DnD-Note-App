import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { rollDice } from '../../utils/dice';
import { useNPCs } from '../../hooks/useDatabase';
import type {
  NPC,
  NPCType,
  Faction,
  GlitchState,
  CorruptionType,
  AbilityScores,
} from '../../models/types';

// ============================================================================
// DATA TABLES — Othloria-flavored NPC generation
// ============================================================================

/** Faction-themed name tables */
const FACTION_NAMES: Record<Faction, { first: string[]; last: string[]; titles: string[] }> = {
  aether_dyne: {
    first: ['Cyrus', 'Elara', 'Mordecai', 'Seraphina', 'Aldric', 'Isolde', 'Viktor', 'Thessaly', 'Caius', 'Nyx',
      'Orlan', 'Vesper', 'Lucius', 'Petra', 'Darius', 'Helene', 'Castor', 'Minerva', 'Silas', 'Octavia',
      'Fenwick', 'Aurelia', 'Dorian', 'Greta', 'Theron', 'Ingrid'],
    last: ['Voltcraft', 'Hexwright', 'Cogburn', 'Aetherforge', 'Ironveil', 'Sparkholm', 'Gearsyn', 'Luminis', 'Brassward', 'Chronomere',
      'Conduitson', 'Galvanex', 'Turbinon', 'Fusemark', 'Catalysk', 'Circuitvane', 'Pressgate', 'Dynaweld', 'Arcforge', 'Powerloom',
      'Hexvalve', 'Forgespun', 'Steamwright', 'Capaciton', 'Wattfield', 'Relayburn'],
    titles: ['Ingeniero Jefe', 'Técnico Hextech', 'Investigador Arcano', 'Operario de Icor', 'Supervisor de Planta', 'Analista de Red Ley',
      'Director de Extracción', 'Especialista en Contención', 'Archivista de Patentes', 'Auditor de Protocolos', 'Maestro de Calderas Arcanas', 'Consultor de Líneas Ley'],
  },
  corona: {
    first: ['Edmund', 'Rowena', 'Percival', 'Genevieve', 'Aldous', 'Cordelia', 'Reginald', 'Beatrix', 'Thadeus', 'Elspeth',
      'Leopold', 'Margaux', 'Ambrose', 'Elowen', 'Bertrand', 'Celestine', 'Godfrey', 'Rosalind', 'Hadrian', 'Isolda',
      'Balthazar', 'Viviana', 'Leander', 'Lysandra', 'Caspian', 'Nerissa'],
    last: ['Thornwall', 'Goldcrest', 'Highmore', 'Ashford', 'Brighthelm', 'Silverkeep', 'Crowmere', 'Ironthrone', 'Shieldhart', 'Valencourt',
      'Kingsward', 'Scepterfield', 'Noblecrest', 'Dawnmantle', 'Regalstone', 'Thronemark', 'Heraldwyn', 'Crownshield', 'Gracemont', 'Peaksworth',
      'Bannerholm', 'Gloryvane', 'Soverign', 'Courtwell', 'Oathmont', 'Rosehelm'],
    titles: ['Caballero del Éter', 'Consejero Real', 'Guardia de la Corona', 'Emisario', 'Heraldo', 'Magistrado',
      'Senescal de la Corte', 'Chambelán Real', 'Mariscal de Campo', 'Canciller del Tesoro', 'Cronista del Reino', 'Juez de la Sala Alta'],
  },
  resistencia: {
    first: ['Kira', 'Jax', 'Sable', 'Riven', 'Ash', 'Mira', 'Dusk', 'Flint', 'Echo', 'Shade',
      'Nix', 'Zephyr', 'Riot', 'Cinder', 'Sparrow', 'Vex', 'Torque', 'Wraith', 'Jinx', 'Talon',
      'Rue', 'Bolt', 'Haze', 'Scar', 'Glimmer', 'Patch'],
    last: ['Shadowmend', 'Rustborn', 'Driftwood', 'Ashvein', 'Hollowstep', 'Nightwhisper', 'Ironbleed', 'Glitchwalk', 'Stormcut', 'Ciphervane',
      'Blackwire', 'Smoketrail', 'Rubbleborn', 'Tunnelgrave', 'Sparkgap', 'Breakwall', 'Scrapjaw', 'Undervolt', 'Flickerbane', 'Ashmark',
      'Blightrun', 'Gutterflame', 'Sabervein', 'Wirecross', 'Hushknife', 'Deadbolt'],
    titles: ['Agente de Celda', 'Saboteador', 'Contrabandista', 'Informante', 'Líder de Célula', 'Hacker de Red Ley',
      'Correo Clandestino', 'Demolicionista', 'Falsificador de Sellos', 'Propagandista', 'Traficante de Reliquias', 'Reclutador de Sombras'],
  },
  guardianes: {
    first: ['Sylvan', 'Briar', 'Thorn', 'Willow', 'Moss', 'Fern', 'Rowan', 'Alder', 'Ivy', 'Cedar',
      'Linden', 'Hazel', 'Juniper', 'Sequoia', 'Birch', 'Sage', 'Heather', 'Elm', 'Clover', 'Ash',
      'Bracken', 'Yarrow', 'Sorrel', 'Tansy', 'Wisteria', 'Oleander'],
    last: ['Rootbinder', 'Leafsong', 'Deepbark', 'Moonseed', 'Thornheart', 'Wildbloom', 'Stonegrove', 'Mistwalker', 'Dewcall', 'Oakshadow',
      'Mosswhisper', 'Vinelash', 'Starbloom', 'Earthsong', 'Seedkeeper', 'Canopyward', 'Fernshade', 'Petalrift', 'Sapthorn', 'Gladewatch',
      'Barkmantle', 'Sunroot', 'Hollowvine', 'Brambletide', 'Lichenveil', 'Pollenmark'],
    titles: ['Druida del Círculo', 'Guardián del Bosque', 'Sanador de Raíces', 'Vigía Natural', 'Portavoz de la Raíz', 'Custodio',
      'Herborista Mayor', 'Oráculo de la Espesura', 'Domador de Bestias', 'Tejedor de Savia', 'Centinela del Equilibrio', 'Cantor de Semillas'],
  },
  branquiales: {
    first: ['Corallyn', 'Tidus', 'Pelagia', 'Nereus', 'Undine', 'Maren', 'Triton', 'Naia', 'Delphis', 'Thalassa',
      'Scylla', 'Pontus', 'Sereia', 'Caspius', 'Azurea', 'Pelago', 'Nautila', 'Oceanus', 'Marisol', 'Abyssos',
      'Selkia', 'Riptide', 'Coralis', 'Nereida', 'Benthis', 'Murena'],
    last: ['Deepcurrent', 'Saltweave', 'Coralspire', 'Tideshaper', 'Abyssgaze', 'Brinewarden', 'Pearlhusk', 'Driftkelp', 'Wavecrest', 'Foamwalker',
      'Shellmantis', 'Reefsong', 'Depthcaller', 'Moonjelly', 'Trenchborn', 'Kelpwarden', 'Undertow', 'Spindrift', 'Barnaclehelm', 'Abyssheart',
      'Tidewhisper', 'Marinecast', 'Leviathan', 'Stormtide', 'Siltweaver', 'Anchordeep'],
    titles: ['Sacerdote Abisal', 'Pescador de Profundidades', 'Navigator', 'Heraldo de Mareas', 'Guardián Coralino', 'Susurrador de Olas',
      'Oráculo de las Corrientes', 'Domador de Leviatanes', 'Embajador Submarino', 'Alquimista de Sal', 'Vigía de Arrecifes', 'Cantor de Abismos'],
  },
  miconidos: {
    first: ['Sporos', 'Mycel', 'Rhizo', 'Phyla', 'Hyphae', 'Pilus', 'Thalli', 'Basidi', 'Lichen', 'Amanita',
      'Boletus', 'Cordycep', 'Ergot', 'Fungi', 'Galeri', 'Inocybe', 'Lactari', 'Mycena', 'Russula', 'Tremell',
      'Xylari', 'Armillari', 'Chanterell', 'Coprin', 'Entolom', 'Pleurot'],
    last: ['Sporeweft', 'Mycolink', 'Humusborn', 'Glowcap', 'Rootmesh', 'Moldvein', 'Truffle', 'Morchell', 'Puffweb', 'Brackenmaw',
      'Sporebloom', 'Capshade', 'Gillthread', 'Decompost', 'Mycelglow', 'Rotweave', 'Fumeguard', 'Lichencrown', 'Moldbloom', 'Substrawl',
      'Toxinveil', 'Biolume', 'Fermentis', 'Sporeguard', 'Humusdrift', 'Capstone'],
    titles: ['Emisario de Esporas', 'Cultivador', 'Enlace de Colonia', 'Soñador Fúngico', 'Guardián del Sustrato', 'Portador de Zestodin',
      'Alquimista de Esporas', 'Tejedora de Micelio', 'Oráculo de la Descomposición', 'Cantor de la Colonia', 'Inoculador', 'Memoria Colectiva'],
  },
  vane_loyalists: {
    first: ['Draven', 'Skarr', 'Malice', 'Grimshaw', 'Vex', 'Cruella', 'Rictus', 'Scoria', 'Blight', 'Mortis',
      'Carrion', 'Noctis', 'Severus', 'Morbid', 'Fang', 'Dolor', 'Rancor', 'Vestige', 'Necrosis', 'Umbra',
      'Havoc', 'Pestis', 'Sinistra', 'Corvax', 'Torment', 'Nihil'],
    last: ['Ironmaw', 'Dreadforge', 'Blackgear', 'Voidsteel', 'Darkwright', 'Bonegrind', 'Hexbane', 'Deathcog', 'Ashgrave', 'Balefire',
      'Painweld', 'Fleshrender', 'Soulchain', 'Bloodforge', 'Grimspark', 'Terrorvolt', 'Rotgear', 'Venomwire', 'Doomhex', 'Woundsteel',
      'Fearsmith', 'Marrowcog', 'Blightvein', 'Torturecraft', 'Nightforged', 'Despairlock'],
    titles: ['Enforcer', 'Inquisidor Hextech', 'Torturador', 'Comandante de Sombra', 'Sicario', 'Artífice Oscuro',
      'Verdugo de Icor', 'Interrogador Supremo', 'Maestro de Dolor', 'Corrupto Mayor', 'Cazador de Desertores', 'Arquitecto de Agonía'],
  },
  alaric_loyalists: {
    first: ['Gareth', 'Helena', 'Brennan', 'Rosalind', 'Cedric', 'Vivienne', 'Arthur', 'Isolde', 'Leoric', 'Amara',
      'Roland', 'Eleanora', 'Tristan', 'Guinevere', 'Baldwin', 'Seraphine', 'Alarion', 'Brienne', 'Galahad', 'Constance',
      'Everett', 'Morgana', 'Percival', 'Alistair', 'Lyanna', 'Theodoric'],
    last: ['Lightforge', 'Truehelm', 'Oathkeeper', 'Brightshield', 'Honorguard', 'Stormwatch', 'Dawnblade', 'Faithward', 'Goldheart', 'Crownwell',
      'Valormark', 'Justicehelm', 'Noblesteel', 'Sanctguard', 'Hopecrest', 'Shiningvow', 'Loyalhart', 'Radiantkeep', 'Vanguardion', 'Stalwarthelm',
      'Truthbrand', 'Honorbright', 'Kingsmantle', 'Gloryvow', 'Gallantford', 'Dutyborne'],
    titles: ['Paladín de la Fe', 'Estratega Real', 'Protector del Trono', 'Caballero Leal', 'Capitán de la Guardia', 'Embajador',
      'Portaestandarte Real', 'Juez de Honor', 'Defensor del Pueblo', 'Confesor de la Corte', 'Campeón del Rey', 'Maestre de Armas Reales'],
  },
  independent: {
    first: ['Zara', 'Pike', 'Quinn', 'Rook', 'Sage', 'Vale', 'Wren', 'Ember', 'Flicker', 'Cade',
      'Milo', 'Lark', 'Ronan', 'Dahlia', 'Orion', 'Thistle', 'Jasper', 'Nessa', 'Cobalt', 'Vesper',
      'Senna', 'Gideon', 'Lyric', 'Bramble', 'Kestrel', 'Opal'],
    last: ['Wanderlight', 'Freestep', 'Dusttrail', 'Copperstring', 'Strangemere', 'Oddwick', 'Loneward', 'Driftmore', 'Mixwell', 'Chancewood',
      'Farwander', 'Coinflip', 'Noroad', 'Tinkervane', 'Luckstep', 'Halfpenny', 'Trailblaze', 'Windgamble', 'Storyspin', 'Rootless',
      'Wayward', 'Barterwell', 'Crosswind', 'Diceborn', 'Freeholm', 'Gypsyvane'],
    titles: ['Mercenario', 'Comerciante Errante', 'Explorador', 'Artesano', 'Tabernero', 'Curandero Itinerante',
      'Cazador de Recompensas', 'Bardo Callejero', 'Buscador de Reliquias', 'Cartógrafo Nómada', 'Herbalista Sin Gremio', 'Apostador Profesional'],
  },
};

/** Races weighted by faction affinity */
const FACTION_RACES: Record<Faction, string[]> = {
  aether_dyne: ['Humano', 'Enano', 'Gnomo', 'Warforged', 'Medio-Elfo'],
  corona: ['Humano', 'Medio-Elfo', 'Aasimar', 'Elfo Alto', 'Humano'],
  resistencia: ['Humano', 'Medio-Orco', 'Tiefling', 'Goblin', 'Cambiaformas'],
  guardianes: ['Elfo del Bosque', 'Firbolg', 'Medio-Elfo', 'Genasi de Tierra', 'Humano'],
  branquiales: ['Tritón', 'Genasi de Agua', 'Humano Costero', 'Sirenido', 'Elfo Marino'],
  miconidos: ['Micónido', 'Firbolg', 'Gnomo de Bosque', 'Humano Infectado', 'Cambiaforma Fúngico'],
  vane_loyalists: ['Humano', 'Tiefling', 'Drow', 'Medio-Orco', 'Warforged Corrompido'],
  alaric_loyalists: ['Humano', 'Medio-Elfo', 'Enano', 'Aasimar', 'Goliat'],
  independent: ['Humano', 'Medio-Elfo', 'Halfling', 'Gnomo', 'Tiefling', 'Enano', 'Genasi'],
};

/** Occupations by NPC type */
const NPC_TYPE_OCCUPATIONS: Record<NPCType, string[]> = {
  ally: ['Compañero de Armas', 'Mentor', 'Guía Local', 'Aliado Secreto', 'Protector',
    'Médico de Campo', 'Ingeniero de Apoyo', 'Vigía de Confianza', 'Explorador Veterano', 'Diplomático Encubierto',
    'Guardaespaldas Jurado', 'Sanador de la Resistencia'],
  enemy: ['Sicario', 'Agente Doble', 'Rival', 'Inquisidor', 'Cazarrecompensas',
    'Asesino de Gremio', 'Saboteador Corporativo', 'Torturador de Icor', 'Contrabandista Traidor', 'Capitán Mercenario',
    'Pirómano Hextech', 'Cultista del Abismo'],
  neutral: ['Ciudadano', 'Artesano', 'Académico', 'Viajero', 'Ermitaño',
    'Barquero', 'Minero de Cristales Ley', 'Tabernero', 'Músico Callejero', 'Cartógrafo',
    'Escriba Público', 'Monje Contemplativo'],
  quest_giver: ['Dador de Misiones', 'Anciano del Pueblo', 'Oficial Desesperado', 'Investigador', 'Profeta',
    'Archivista con un Misterio', 'Padre Desesperado', 'Noble en Desgracia', 'Espíritu Vinculado', 'Científico Renegado',
    'Sacerdotisa de las Mareas', 'Superviviente del Glitch'],
  merchant: ['Comerciante de Reliquias', 'Herrero Hextech', 'Alquimista', 'Contrabandista', 'Boticario',
    'Vendedor de Información', 'Traficante de Icor', 'Joyero de Cristales Ley', 'Armero de Servoarmaduras', 'Prestamista del Bajo Mundo',
    'Herbalista Ambulante', 'Subastador de Artefactos'],
  informant: ['Espía', 'Soplón', 'Observador', 'Cronista', 'Red de Susurros',
    'Interceptor de Mensajes', 'Desencriptador', 'Infiltrado Corporativo', 'Oreja del Mercado Negro', 'Doble Agente',
    'Periodista Clandestino', 'Lector de Labios'],
  boss: ['Señor de la Guerra', 'Archimago Corrompido', 'General', 'Líder de Culto', 'Aberración',
    'Director Ejecutivo Siniestro', 'Matriarca de la Sombra', 'Heraldo del Glitch', 'Leviatán Despierto', 'Rey Fúngico',
    'Autómata Consciente', 'Alquimista Demente'],
};

/** Personality traits themed to Othloria */
const PERSONALITIES: string[] = [
  // --- Original traits ---
  'Paranoico por el Glitch', 'Obsesionado con Hextech', 'Nostálgico del viejo Othloria',
  'Cínico sobre la Corona', 'Devoto de la Raíz', 'Adicto al Icor refinado',
  'Coleccionista de reliquias pre-Glitch', 'Teme la oscuridad del Abismo',
  'Desconfía de la magia arcana', 'Sueña con esporas luminiscentes',
  'Habla en acertijos tecnológicos', 'Protector feroz de los débiles',
  'Comercia información como moneda', 'Fascina por las anomalías temporales',
  'Escucha voces de la Red Ley', 'Marca cada pared con runas de protección',
  'Odia a los warforged por principio', 'Cree que los Micónidos son el futuro',
  'Busca redención por crímenes pasados', 'Tiene un tic nervioso cuando miente',
  'Colecciona fragmentos de cristales Ley', 'Alimenta animales callejeros en secreto',
  'Murmura oraciones a deidades olvidadas', 'Dibuja mapas obsesivamente',
  // --- Physical quirks / mannerisms ---
  'Tiene cicatrices luminiscentes que brillan con estrés',
  'Silba canciones de la vieja Aethelgard sin darse cuenta',
  'Un ojo cambia de color según su estado emocional',
  'Huele permanentemente a ozono por exposición a líneas Ley',
  'Tiene venas que brillan con un tenue color púrpura bajo la piel',
  'Siempre lleva guantes para ocultar dedos parcialmente cristalizados',
  'Su pelo cambia de tono según la estación, como las hojas',
  'Tose esporas iridiscentes cuando se pone nervioso',
  'Tiene una marca de quemadura con forma de engranaje en la mejilla',
  'Cojea levemente — la pierna nunca sanó bien tras el último Glitch',
  // --- Faction-specific traits ---
  'Habla usando jerga corporativa de Aether-Dyne incluso fuera del trabajo',
  'Reza a los espíritus del agua cada amanecer',
  'Tiene un ritual diario de limpieza de sus implantes Hextech',
  'Nunca come nada que no haya cultivado en la Colonia Mycelia',
  'Se cuadra instintivamente ante cualquier figura de autoridad real',
  'Usa señas secretas de la Resistencia incluso en conversaciones normales',
  'Habla de Lord Vane con una mezcla de terror y admiración',
  'Siempre verifica si hay dispositivos de escucha antes de hablar',
  'Lleva un pequeño terrario con esporas vivas como compañía',
  'Cita reglamentos de la Corona constantemente',
  // --- Campaign-specific traits ---
  'Lleva un frasco de Icor como amuleto de protección',
  'Cuenta historias del mundo pre-Glitch a cualquiera que escuche',
  'Afirma haber visto el interior de un Nodo Ley activo',
  'Guarda un cristal Ley roto que vibra cuando hay peligro',
  'Tiene pesadillas recurrentes sobre la Disonancia Aetérica',
  'Cree firmemente que los Cañones Arcanos pueden usarse para el bien',
  'Lleva un diario cifrado con observaciones sobre anomalías del Glitch',
  'Recoge agua de diferentes fuentes para analizar la corrupción de Icor',
  'Consulta un viejo mapa de las líneas Ley antes de tomar cualquier decisión',
  'Asegura poder sentir cuándo se aproxima un pulso de Glitch',
  // --- Emotional / behavioral ---
  'Extremadamente leal pero incapaz de perdonar traiciones',
  'Se paraliza cuando ve tecnología Hextech dañada',
  'Ríe en los momentos más inapropiados, un mecanismo de defensa',
  'Incapaz de mentir sin que le tiemble la mano izquierda',
  'Habla con los muertos como si siguieran presentes',
  'Se obsesiona con un proyecto y abandona todo lo demás',
  'Llora en silencio cuando escucha música de la vieja era',
  'Se vuelve agresivo ante cualquier mención de Aether-Dyne',
  'Confía demasiado rápido y luego se arrepiente amargamente',
  'Mantiene una calma sobrenatural incluso en combate, lo cual inquieta a sus aliados',
  'Nunca duerme dos noches en el mismo lugar',
  'Colecciona deudas de favor como si fueran monedas de oro',
  'Tiene una risa contagiosa que oculta un profundo vacío interior',
  'Trata a su arma como si fuera un ser vivo con nombre propio',
  'Solo puede relajarse cuando está reparando algo mecánico',
  'Repite tres veces toda promesa que hace, un viejo ritual de su pueblo',
];

/** Motivations */
const MOTIVATIONS: string[] = [
  // --- Original ---
  'Encontrar una cura para la corrupción de Icor', 'Restaurar la gloria de Aethelgard',
  'Vengar a un ser querido muerto por el Glitch', 'Acumular poder Hextech sin límites',
  'Proteger la Colonia Mycelia de la explotación', 'Escapar de Othloria para siempre',
  'Descubrir la verdad sobre la Disonancia Aetérica', 'Reunificar las facciones bajo una bandera',
  'Sabotear los planes de Aether-Dyne Industries', 'Encontrar los Nodos Ley perdidos',
  'Liberar a los prisioneros de las fábricas de Icor', 'Conseguir una audiencia con el Rey Alaric',
  'Destruir el Receptáculo de Dolor de los Micónidos', 'Controlar la Red de Cañones Arcanos',
  'Sobrevivir un día más en las tierras salvajes', 'Ganarse la confianza de la Resistencia',
  // --- Faction & power ---
  'Ascender dentro de la jerarquía de Aether-Dyne a cualquier coste',
  'Convertirse en el próximo Heraldo del Éter',
  'Derrocar a Lord Vane y tomar su lugar',
  'Fundar una nueva facción que trascienda las antiguas lealtades',
  'Unir a los Branquiales y los Guardianes contra las corporaciones',
  // --- Personal ---
  'Encontrar a un familiar desaparecido durante el último pulso de Glitch',
  'Recuperar los recuerdos perdidos tras la exposición a Icor',
  'Demostrar su inocencia de un crimen que no cometió',
  'Pagar una deuda de sangre que arrastra desde hace años',
  'Criar a un hijo en un mundo que no sea una pesadilla',
  // --- Knowledge & discovery ---
  'Descifrar los textos antiguos de la civilización pre-Glitch',
  'Cartografiar las zonas de Glitch inestables de todo Othloria',
  'Entender la conexión entre el Éter y la Raíz a nivel fundamental',
  'Encontrar la fuente original del Icor antes de que sea demasiado tarde',
  'Documentar todas las especies afectadas por la corrupción fúngica',
  // --- Survival & resistance ---
  'Crear una ruta de escape segura fuera de las Tierras del Glitch',
  'Establecer una red de refugios para los desplazados por la guerra',
  'Robar los planos de un arma secreta de Aether-Dyne',
  'Desmantelar la red de espionaje de la Corona pieza por pieza',
  'Contaminar las reservas de Icor de Lord Vane con un antídoto experimental',
  // --- Spiritual & existential ---
  'Alcanzar la comunión perfecta con el Micelio Colectivo',
  'Escuchar la canción original de la Raíz del Mundo',
  'Descubrir si las entidades del Abismo pueden ser redimidas',
  'Trascender la mortalidad mediante la fusión con un Nodo Ley',
  'Probar que los dioses antiguos de Othloria siguen vivos en algún lugar',
  'Purificar un Nodo Ley corrupto para restaurar una zona muerta',
  'Encontrar el punto exacto donde el Éter y el Abismo se tocan',
];

/** Fears */
const FEARS: string[] = [
  // --- Original ---
  'Ser consumido por el Glitch', 'Que Aether-Dyne descubra su secreto',
  'Las esporas necróticas de la Underdark', 'Perder la cordura por exposición a Icor',
  'La llegada del próximo Cataclismo Aetérico', 'Ser traicionado por su propia facción',
  'Los warforged sin alma', 'Las criaturas del Abismo Inferior',
  'Que la Raíz del Mundo muera', 'Ser convertido en un Receptáculo de Dolor',
  'Los experimentos de Lord Vane', 'Perder sus modificaciones Hextech',
  // --- Corruption & body horror ---
  'Que las esporas de Zestodin tomen control de su mente',
  'Despertar un día y descubrir que ya no es humano',
  'Que su cuerpo rechace los implantes Hextech de forma catastrófica',
  'La corrupción lenta del Icor consumiendo sus recuerdos uno a uno',
  'Convertirse en una aberración sin consciencia de sí mismo',
  // --- Social & existential ---
  'Morir sin que nadie recuerde su nombre',
  'Que sus hijos hereden la corrupción que lleva en la sangre',
  'Ser olvidado por la persona que más ama',
  'Descubrir que toda su vida ha sido una manipulación de Aether-Dyne',
  'Que la Resistencia descubra su pasado como colaborador',
  // --- World threats ---
  'Un segundo Gran Glitch que destruya lo poco que queda',
  'Que los Cañones Arcanos se activen contra ciudades inocentes',
  'La expansión descontrolada de la Colonia Mycelia sobre las ciudades',
  'Que las aguas de Neothalassa se eleven y devoren la costa',
  'El despertar de algo antiguo y hambriento bajo las líneas Ley',
  // --- Personal & phobias ---
  'La oscuridad absoluta de los túneles bajo Aethelgard',
  'El silencio — porque cuando las líneas Ley callan, algo terrible se acerca',
  'Las tormentas aetéricas que distorsionan el espacio y el tiempo',
  'Quedarse atrapado en una zona de Glitch sin salida posible',
  'Que sus secretos se revelen y destruyan todo lo que ha construido',
  'El sonido de los engranajes de las fábricas de Icor al detenerse',
  'Las mareas negras que traen criaturas del fondo del Abismo',
];

/** Biography templates with {name}, {faction}, {race}, {occupation} placeholders */
const BIO_TEMPLATES: string[] = [
  // --- Original 8 ---
  '{name} sobrevivió al último pulso de Glitch en las calles de Aethelgard, y desde entonces {occupation_action}. Pocos saben que guarda un secreto que podría cambiar el equilibrio entre las facciones.',
  'Nacid@ entre las sombras de {faction_place}, {name} aprendió que en Othloria la confianza es la moneda más cara. Ahora {occupation_action}, esperando el momento adecuado para actuar.',
  'Cuando las líneas Ley temblaron por última vez, {name} perdió todo excepto su determinación. Como {occupation_lower}, ha construido una red de contactos que {faction_agent} no puede ignorar.',
  'Las cicatrices de {name} cuentan la historia de quien ha caminado entre los residuos de Icor y vivido para contarlo. {race_adj} de nacimiento, {faction_role} por elección.',
  'Dicen que {name} fue encontrad@ vagando cerca de un Nodo Ley destrozado, sin memoria pero con habilidades inexplicables. Ahora sirve como {occupation_lower}, aunque sus sueños susurran algo más grande.',
  '{name} trabaja en las entrañas de Othloria donde la luz del Éter no llega. Como {occupation_lower} de {faction_name}, ha visto cosas que harían huir a soldados veteranos.',
  'Desde que el Glitch arrasó su hogar, {name} juró no depender de nadie más que de sí mism@. {race_adj} y {occupation_lower}, recorre {faction_place} buscando respuestas que nadie quiere dar.',
  'El pasado de {name} es un rompecabezas con piezas faltantes — fragmentos de memoria borrados por exposición a Icor crudo. Solo recuerda que debe encontrar algo antes de que sea demasiado tarde.',
  // --- New 14 ---
  'Antes del Glitch, {name} era alguien completamente diferente. Ahora, como {occupation_lower} en {faction_place}, lleva una vida que jamás habría imaginado — y descubre que le gusta más de lo que debería.',
  '{name} nació en la frontera donde el Éter y la Raíz se tocan, marcad@ por ambas fuerzas desde la cuna. {race_adj} por sangre, {faction_role} por necesidad, no encaja del todo en ningún mundo.',
  'Los rumores sobre {name} son contradictorios: unos dicen que es un traidor, otros un héroe. La verdad es que {occupation_action} mientras juega un juego peligroso entre las facciones.',
  'Una deuda impagable ata a {name} a {faction_name}. Como {occupation_lower}, cumple órdenes sin preguntar, pero cada noche se pregunta cuándo llegará el momento de romper las cadenas.',
  '{name} emergió de las aguas contaminadas de Neothalassa con cicatrices que ningún sanador puede explicar. {race_adj} y resistente, ahora {occupation_action} en {faction_place}.',
  'Hay quienes recuerdan a {name} como un nombre susurrado en los callejones de Aethelgard. {race_adj} y calculador, nadie sabe exactamente para quién trabaja, solo que su precio tiene límites extraños.',
  'La primera vez que {name} tocó un cristal Ley, vio visiones del futuro. Ahora, como {occupation_lower} de {faction_name}, intenta descifrar si lo que vio es una profecía o una advertencia.',
  'En {faction_place}, todos conocen a {name} — o creen conocerl@. La verdad es que {occupation_action} mientras oculta una identidad que podría ponerlo todo patas arriba.',
  '{name} fue criad@ por warforged en los márgenes de la civilización, sin saber nada de facciones ni política. Ahora, como {occupation_lower}, descubre que el mundo es más complicado de lo que le enseñaron.',
  'El día que las fábricas de Icor explotaron en el distrito industrial, {name} perdió algo más que su hogar. Como {faction_role}, canaliza esa pérdida en cada decisión que toma.',
  'Nadie elige nacer en {faction_place}, pero {name} eligió quedarse. {race_adj} y testarudo, {occupation_action} con una determinación que roza la obsesión.',
  '{name} llegó a Othloria desde tierras lejanas buscando fortuna y encontró el caos del Glitch. Adaptarse o morir — eligió adaptarse, y como {occupation_lower} ha encontrado su propio camino.',
  'Una antigua profecía micónida menciona a alguien con las características exactas de {name}. Aunque lo niega, su papel como {occupation_lower} en {faction_place} parece encajar demasiado bien.',
  'Tres veces han intentado matar a {name}, y tres veces ha sobrevivido. Como {occupation_lower} de {faction_name}, sabe que la cuarta vez podría ser diferente, pero se niega a huir.',
];

/** Faction place names */
const FACTION_PLACES: Record<Faction, string> = {
  aether_dyne: 'las factorías de Aether-Dyne',
  corona: 'los salones de la Corona',
  resistencia: 'los túneles de la Resistencia',
  guardianes: 'los bosques sagrados',
  branquiales: 'las profundidades de Neothalassa',
  miconidos: 'la Colonia Mycelia',
  vane_loyalists: 'las forjas oscuras de Lord Vane',
  alaric_loyalists: 'la corte del Rey Alaric',
  independent: 'los márgenes de la civilización',
};

/** Faction display names */
const FACTION_DISPLAY: Record<Faction, string> = {
  aether_dyne: 'Aether-Dyne Industries',
  corona: 'La Corona',
  resistencia: 'La Resistencia',
  guardianes: 'Guardianes de la Naturaleza',
  branquiales: 'Los Branquiales',
  miconidos: 'Los Micónidos',
  vane_loyalists: 'Leales a Lord Vane',
  alaric_loyalists: 'Leales al Rey Alaric',
  independent: 'Independiente',
};

/** Race-based adjectives for bios */
const RACE_ADJECTIVES: Record<string, string> = {
  'Humano': 'Humano resiliente',
  'Enano': 'Enano tenaz',
  'Elfo del Bosque': 'Élfico y sigiloso',
  'Medio-Elfo': 'Mestizo adaptable',
  'Gnomo': 'Gnomo ingenioso',
  'Tiefling': 'Tiefling marcado por el Abismo',
  'Medio-Orco': 'Medio-Orco implacable',
  'Firbolg': 'Firbolg guardián',
  'Tritón': 'Tritón de aguas profundas',
  'Genasi de Agua': 'Genasi con sangre de marea',
  'Genasi de Tierra': 'Genasi de raíces profundas',
  'Warforged': 'Constructo reanimado',
  'Aasimar': 'Aasimar radiante',
  'Goliat': 'Goliat inquebrantable',
  'Halfling': 'Halfling astuto',
  'Micónido': 'Fúngico y enigmático',
  'Goblin': 'Goblin superviviente',
  'Drow': 'Drow de sombras eternas',
  'Cambiaformas': 'Cambiaformas sin rostro',
};

// ============================================================================
// GENERATION LOGIC
// ============================================================================

/** 4d6 drop lowest for a single ability score */
function roll4d6DropLowest(): number {
  const result = rollDice('4d6');
  const sorted = [...result.dice].sort((a, b) => a - b);
  // Drop the lowest die
  return sorted[1] + sorted[2] + sorted[3];
}

/** Generate full ability scores */
function generateAbilityScores(): AbilityScores {
  return {
    strength: roll4d6DropLowest(),
    dexterity: roll4d6DropLowest(),
    constitution: roll4d6DropLowest(),
    intelligence: roll4d6DropLowest(),
    wisdom: roll4d6DropLowest(),
    charisma: roll4d6DropLowest(),
  };
}

/** Pick a random element from an array */
function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Pick N unique random elements */
function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(n, arr.length));
}

/** Determine glitch state based on a "zone danger" level (0-100) */
function determineGlitchState(glitchZoneLevel: number): GlitchState {
  if (glitchZoneLevel >= 80) return 'critical';
  if (glitchZoneLevel >= 60) return 'severe';
  if (glitchZoneLevel >= 40) return 'moderate';
  if (glitchZoneLevel >= 20) return 'minor';
  return 'none';
}

/** Auto-generate corruptions based on glitch level and faction */
function determineCorruptions(glitchState: GlitchState, faction: Faction): CorruptionType[] {
  const corruptions: CorruptionType[] = [];

  if (glitchState === 'severe' || glitchState === 'critical') {
    corruptions.push(pick(['icor', 'hextech', 'abyssal']));
  }

  // Faction-specific corruptions
  if (faction === 'miconidos') corruptions.push('spore');
  if (faction === 'aether_dyne' && Math.random() > 0.5) corruptions.push('hextech');
  if (faction === 'vane_loyalists' && Math.random() > 0.4) corruptions.push('icor');
  if (faction === 'branquiales' && Math.random() > 0.6) corruptions.push('abyssal');

  // De-duplicate
  return [...new Set(corruptions)];
}

/** Generate a two-line biography */
function generateBiography(
  name: string,
  faction: Faction,
  race: string,
  occupation: string,
): string {
  const template = pick(BIO_TEMPLATES);

  const raceAdj = RACE_ADJECTIVES[race] || race;
  const factionPlace = FACTION_PLACES[faction];
  const factionName = FACTION_DISPLAY[faction];

  // Determine faction role description
  const factionRoles: Record<Faction, string> = {
    aether_dyne: 'ingeniero corporativo',
    corona: 'servidor de la Corona',
    resistencia: 'rebelde clandestino',
    guardianes: 'protector del equilibrio',
    branquiales: 'hijo de las mareas',
    miconidos: 'voz de la Colonia',
    vane_loyalists: 'peón de Vane',
    alaric_loyalists: 'leal al verdadero rey',
    independent: 'alma libre',
  };

  // Determine occupation action
  const occupationActions = [
    `trabaja como ${occupation.toLowerCase()} para sobrevivir`,
    `usa su posición de ${occupation.toLowerCase()} para reunir información`,
    `se ha ganado una reputación como ${occupation.toLowerCase()}`,
    `sirve como ${occupation.toLowerCase()} mientras planea su siguiente movimiento`,
  ];

  return template
    .replace(/{name}/g, name)
    .replace(/{faction_place}/g, factionPlace)
    .replace(/{faction_name}/g, factionName)
    .replace(/{faction_agent}/g, factionName)
    .replace(/{faction_role}/g, factionRoles[faction])
    .replace(/{race_adj}/g, raceAdj)
    .replace(/{occupation_lower}/g, occupation.toLowerCase())
    .replace(/{occupation_action}/g, pick(occupationActions));
}

/** Generate a hextech modification set */
function generateHextech(faction: Faction): NPC['hextechModifications'] | undefined {
  const shouldHave =
    faction === 'aether_dyne' ? Math.random() > 0.3 :
    faction === 'vane_loyalists' ? Math.random() > 0.4 :
    faction === 'corona' ? Math.random() > 0.7 :
    Math.random() > 0.85;

  if (!shouldHave) return undefined;

  const parts = pickN([
    // --- Original 9 ---
    'Ojo Arcano Izquierdo', 'Brazo de Servo-Armadura', 'Pierna Hidráulica',
    'Implante Craneal de Red Ley', 'Columna Vertebral Reforzada', 'Mano Protésica Hextech',
    'Regulador Cardíaco de Icor', 'Pulmón de Filtro Aetérico', 'Laringe Moduladora',
    // --- New 12 ---
    'Oído Interno Amplificado', 'Retina de Visión Nocturna Hextech', 'Mandíbula de Aleación Aetérica',
    'Articulaciones de Rodilla con Amortiguadores de Éter', 'Dermis Subdérmica Blindada',
    'Regulador Neural de Dolor', 'Conductos de Refrigeración Subcutáneos',
    'Interfaz de Datos Cortical', 'Plexo Solar Energético', 'Costillas de Refuerzo Hextech',
    'Dedo Índice con Proyector Holográfico', 'Sistema de Filtración Sanguínea Anti-Icor',
    'Antebrazos con Escudos Deflectores Retráctiles', 'Núcleo Espinal de Almacenamiento Aetérico',
    'Glándulas Suprarrenales Sintéticas', 'Esternón con Generador de Pulso Ley',
    'Tendones de Fibra Hextech en Piernas', 'Cráneo Parcialmente Recubierto de Aleación Oscura',
  ], Math.floor(Math.random() * 3) + 1);

  return {
    hasServoArmor: Math.random() > 0.6,
    cyberneticParts: parts,
    dependencyLevel: Math.floor(Math.random() * 8) + 1,
  };
}

// ============================================================================
// GENERATED NPC INTERFACE
// ============================================================================

interface GeneratedNPC {
  name: string;
  title: string;
  race: string;
  occupation: string;
  npcType: NPCType;
  faction: Faction;
  glitchState: GlitchState;
  corruptionTypes: CorruptionType[];
  isGlitchResistant: boolean;
  abilityScores: AbilityScores;
  personality: string[];
  motivations: string[];
  fears: string[];
  secrets: string[];
  biography: string;
  challengeRating: number;
  hitPoints: number;
  armorClass: number;
  hextechModifications?: NPC['hextechModifications'];
  zestodinInfection?: NPC['zestodinInfection'];
}

// ============================================================================
// COMPONENT
// ============================================================================

const ALL_FACTIONS: { value: Faction; label: string; color: string }[] = [
  { value: 'aether_dyne', label: 'Aether-Dyne', color: 'text-eter-400' },
  { value: 'corona', label: 'La Corona', color: 'text-hextech-gold' },
  { value: 'resistencia', label: 'Resistencia', color: 'text-red-400' },
  { value: 'guardianes', label: 'Guardianes', color: 'text-green-400' },
  { value: 'branquiales', label: 'Branquiales', color: 'text-blue-400' },
  { value: 'miconidos', label: 'Micónidos', color: 'text-raiz-400' },
  { value: 'vane_loyalists', label: 'Leales a Vane', color: 'text-purple-400' },
  { value: 'alaric_loyalists', label: 'Leales a Alaric', color: 'text-amber-400' },
  { value: 'independent', label: 'Independiente', color: 'text-slate-400' },
];

const ALL_NPC_TYPES: { value: NPCType; label: string; icon: string }[] = [
  { value: 'ally', label: 'Aliado', icon: '🤝' },
  { value: 'enemy', label: 'Enemigo', icon: '⚔️' },
  { value: 'neutral', label: 'Neutral', icon: '😐' },
  { value: 'quest_giver', label: 'Quest Giver', icon: '📜' },
  { value: 'merchant', label: 'Comerciante', icon: '🪙' },
  { value: 'informant', label: 'Informante', icon: '👁️' },
  { value: 'boss', label: 'Boss', icon: '💀' },
];

const ABILITY_LABELS: { key: keyof AbilityScores; label: string; abbr: string }[] = [
  { key: 'strength', label: 'Fuerza', abbr: 'FUE' },
  { key: 'dexterity', label: 'Destreza', abbr: 'DES' },
  { key: 'constitution', label: 'Constitución', abbr: 'CON' },
  { key: 'intelligence', label: 'Inteligencia', abbr: 'INT' },
  { key: 'wisdom', label: 'Sabiduría', abbr: 'SAB' },
  { key: 'charisma', label: 'Carisma', abbr: 'CAR' },
];

/** Get modifier from score */
function getModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** Format modifier with sign */
function formatMod(score: number): string {
  const mod = getModifier(score);
  return mod >= 0 ? `+${mod}` : `${mod}`;
}

/** Color based on score */
function getScoreColor(score: number): string {
  if (score >= 18) return 'text-hextech-gold';
  if (score >= 16) return 'text-green-400';
  if (score >= 13) return 'text-eter-400';
  if (score >= 10) return 'text-slate-300';
  if (score >= 8) return 'text-amber-400';
  return 'text-red-400';
}

/** Bar width percentage based on score (3-18 range) */
function getScorePercent(score: number): number {
  return Math.min(100, Math.max(0, ((score - 3) / 15) * 100));
}

/** Glitch state colors and labels */
function getGlitchDisplay(state: GlitchState): { label: string; color: string; bgClass: string } {
  switch (state) {
    case 'none': return { label: 'Ninguno', color: 'text-slate-500', bgClass: 'bg-slate-700' };
    case 'minor': return { label: 'Menor', color: 'text-eter-400', bgClass: 'bg-eter-900/40' };
    case 'moderate': return { label: 'Moderado', color: 'text-yellow-400', bgClass: 'bg-yellow-900/30' };
    case 'severe': return { label: 'Severo', color: 'text-orange-400', bgClass: 'bg-orange-900/30' };
    case 'critical': return { label: 'Crítico', color: 'text-red-400', bgClass: 'bg-red-900/30' };
  }
}

export default function NPCGenerator() {
  // Controls
  const [selectedFaction, setSelectedFaction] = useState<Faction | 'random'>('random');
  const [selectedType, setSelectedType] = useState<NPCType | 'random'>('random');
  const [glitchZoneLevel, setGlitchZoneLevel] = useState(30);

  // Generated NPC state
  const [generated, setGenerated] = useState<GeneratedNPC | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Save state
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // History
  const [history, setHistory] = useState<GeneratedNPC[]>([]);

  const { create } = useNPCs();

  // ---- GENERATE ----
  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    setSaveSuccess(false);
    setSaveError(null);

    // Delay for dramatic effect
    setTimeout(() => {
      const faction: Faction = selectedFaction === 'random'
        ? pick(ALL_FACTIONS).value
        : selectedFaction;

      const npcType: NPCType = selectedType === 'random'
        ? pick(ALL_NPC_TYPES).value
        : selectedType;

      const names = FACTION_NAMES[faction];
      const firstName = pick(names.first);
      const lastName = pick(names.last);
      const name = `${firstName} ${lastName}`;
      const title = pick(names.titles);

      const race = pick(FACTION_RACES[faction]);
      const occupation = pick(NPC_TYPE_OCCUPATIONS[npcType]);

      const abilityScores = generateAbilityScores();
      const glitchState = determineGlitchState(glitchZoneLevel);
      const corruptionTypes = determineCorruptions(glitchState, faction);
      const isGlitchResistant = faction === 'resistencia' ? Math.random() > 0.4 : Math.random() > 0.9;

      // CR based on NPC type
      const crByType: Record<NPCType, () => number> = {
        ally: () => Math.floor(Math.random() * 5) + 1,
        enemy: () => Math.floor(Math.random() * 8) + 2,
        neutral: () => Math.random() > 0.5 ? 0 : Math.floor(Math.random() * 3),
        quest_giver: () => Math.floor(Math.random() * 4) + 1,
        merchant: () => Math.floor(Math.random() * 3),
        informant: () => Math.floor(Math.random() * 3) + 1,
        boss: () => Math.floor(Math.random() * 10) + 5,
      };
      const cr = crByType[npcType]();

      // HP/AC approximation based on CR
      const hp = Math.max(10, cr * 15 + Math.floor(Math.random() * 20) + abilityScores.constitution);
      const ac = Math.min(20, 10 + Math.floor(cr / 2) + getModifier(abilityScores.dexterity));

      const hextechMods = generateHextech(faction);
      const zestodinInfection = faction === 'miconidos' && Math.random() > 0.5
        ? { isInfected: true, isPainReceptacle: Math.random() > 0.85 }
        : undefined;

      const personality = pickN(PERSONALITIES, 3);
      const motivations = pickN(MOTIVATIONS, 2);
      const fears = pickN(FEARS, 2);

      // Generate a secret
      const secretTemplates = [
        // --- Original 8 ---
        `Trabaja en secreto para ${pick(ALL_FACTIONS.filter(f => f.value !== faction)).label}.`,
        `Ha sido expuest@ a Icor crudo y oculta los síntomas.`,
        `Posee un fragmento de un Nodo Ley destruido.`,
        `Tiene conocimiento sobre la ubicación de un artefacto perdido.`,
        `Es inmune al Glitch por razones desconocidas.`,
        `Ha visto el interior de los laboratorios secretos de Aether-Dyne.`,
        `Mantiene comunicación con una entidad del Abismo.`,
        `Conoce la verdadera identidad de un miembro importante de ${FACTION_DISPLAY[faction]}.`,
        // --- New 14 ---
        `Fue un Receptáculo de Dolor y logró liberarse, pero el proceso dejó cicatrices psíquicas permanentes.`,
        `Tiene acceso a un pasadizo secreto que conecta ${FACTION_PLACES[faction]} con una zona de Glitch estable.`,
        `Esconde un prototipo de arma Hextech robado de las forjas de Lord Vane.`,
        `Es portador de una cepa única de Zestodin que le otorga visiones proféticas.`,
        `Mató a alguien importante y ocultó el cuerpo en las catacumbas bajo Aethelgard.`,
        `Puede escuchar la Red Ley — literalmente oye susurros de las líneas de energía.`,
        `Tiene un pacto secreto con un Leviatán de las profundidades de Neothalassa.`,
        `Ha descubierto que los warforged poseen fragmentos de almas humanas atrapadas.`,
        `Guarda un mapa que señala la ubicación de un Nodo Ley intacto y desconocido.`,
        `Es descendiente directo de los fundadores originales de Aethelgard.`,
        `Ha robado documentos que prueban que ${FACTION_DISPLAY[faction]} ordenó la destrucción de un asentamiento civil.`,
        `Posee la fórmula para purificar el Icor, pero la esconde por miedo a las consecuencias.`,
        `Fue sometid@ a experimentos por Aether-Dyne y desarrolló habilidades que no comprende.`,
        `Sabe que el próximo pulso de Glitch ha sido provocado artificialmente y conoce la fecha exacta.`,
        `Tiene una conexión empática involuntaria con la Colonia Mycelia — siente lo que sienten las esporas.`,
        `Esconde un cristal Ley vivo que crece lentamente y parece tener voluntad propia.`,
      ];
      const secrets = [pick(secretTemplates)];

      const biography = generateBiography(name, faction, race, occupation);

      const npc: GeneratedNPC = {
        name,
        title,
        race,
        occupation,
        npcType,
        faction,
        glitchState,
        corruptionTypes,
        isGlitchResistant,
        abilityScores,
        personality,
        motivations,
        fears,
        secrets,
        biography,
        challengeRating: cr,
        hitPoints: hp,
        armorClass: ac,
        hextechModifications: hextechMods,
        zestodinInfection,
      };

      setGenerated(npc);
      setHistory(prev => [npc, ...prev].slice(0, 10));
      setIsGenerating(false);
    }, 600);
  }, [selectedFaction, selectedType, glitchZoneLevel]);

  // ---- SAVE TO DB ----
  const handleSave = useCallback(async () => {
    if (!generated) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      const npcData: Omit<NPC, 'id' | 'createdAt' | 'updatedAt'> = {
        entityType: 'npc',
        name: generated.name,
        description: generated.biography,
        notes: `**Generado por la Fábrica de Personajes**\n\nBiografía: ${generated.biography}\n\nPersonalidad: ${generated.personality.join(', ')}\nMotivaciones: ${generated.motivations.join(', ')}\nMiedos: ${generated.fears.join(', ')}`,
        tags: [
          generated.faction,
          generated.npcType,
          generated.race.toLowerCase().replace(/\s/g, '-'),
          'generado',
        ],
        isSecret: false,
        title: generated.title,
        race: generated.race,
        occupation: generated.occupation,
        npcType: generated.npcType,
        faction: generated.faction,
        challengeRating: generated.challengeRating,
        hitPoints: generated.hitPoints,
        armorClass: generated.armorClass,
        glitchState: generated.glitchState,
        corruptionTypes: generated.corruptionTypes,
        isGlitchResistant: generated.isGlitchResistant,
        hextechModifications: generated.hextechModifications,
        zestodinInfection: generated.zestodinInfection,
        personality: generated.personality,
        motivations: generated.motivations,
        fears: generated.fears,
        secrets: generated.secrets,
        allies: [],
        enemies: [],
        questsGiven: [],
        questsInvolved: [],
        keyDialogues: [],
      };

      const result = await create(npcData);

      if (result.success) {
        setSaveSuccess(true);
      } else {
        setSaveError(result.error || 'Error al guardar el NPC');
      }
    } catch (err) {
      setSaveError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  }, [generated, create]);

  // ---- RENDER ----
  return (
    <div className="space-y-6">
      {/* Controls Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Faction Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
            Facción
          </label>
          <select
            value={selectedFaction}
            onChange={(e) => setSelectedFaction(e.target.value as Faction | 'random')}
            className="input w-full"
          >
            <option value="random">🎲 Aleatoria</option>
            {ALL_FACTIONS.map(f => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>

        {/* NPC Type Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
            Tipo de NPC
          </label>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as NPCType | 'random')}
            className="input w-full"
          >
            <option value="random">🎲 Aleatorio</option>
            {ALL_NPC_TYPES.map(t => (
              <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
            ))}
          </select>
        </div>

        {/* Glitch Zone Level */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider">
            Nivel de Glitch de Zona: <span className={getGlitchDisplay(determineGlitchState(glitchZoneLevel)).color}>{glitchZoneLevel}%</span>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={glitchZoneLevel}
            onChange={(e) => setGlitchZoneLevel(Number(e.target.value))}
            className="w-full accent-raiz-500"
          />
          <div className="flex justify-between text-[10px] text-slate-600">
            <span>Seguro</span>
            <span>Inestable</span>
            <span>Peligroso</span>
            <span>Catastrófico</span>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-center">
        <motion.button
          onClick={handleGenerate}
          disabled={isGenerating}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className={`
            relative px-8 py-4 rounded-xl font-display text-lg
            border-2 transition-all duration-300
            ${isGenerating
              ? 'border-raiz-600 bg-raiz-950/50 text-raiz-400 cursor-wait'
              : 'border-raiz-500 bg-raiz-950/30 text-raiz-300 hover:bg-raiz-900/40 hover:shadow-lg hover:shadow-raiz-500/20'
            }
          `}
        >
          {isGenerating ? (
            <span className="flex items-center gap-3">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                className="inline-block"
              >
                ⚙️
              </motion.span>
              Fabricando Personaje...
            </span>
          ) : (
            <span className="flex items-center gap-3">
              <span className="text-2xl">🧬</span>
              Generar Semilla
            </span>
          )}

          {/* Decorative corner accents */}
          <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-raiz-400 rounded-tl-lg" />
          <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-raiz-400 rounded-tr-lg" />
          <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-raiz-400 rounded-bl-lg" />
          <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-raiz-400 rounded-br-lg" />
        </motion.button>
      </div>

      {/* Generated NPC Card */}
      <AnimatePresence mode="wait">
        {generated && (
          <motion.div
            key={generated.name + generated.biography}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="relative border-2 border-slate-700 rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800/80 to-slate-900"
          >
            {/* Glitch overlay for corrupted NPCs */}
            {generated.glitchState !== 'none' && (
              <div className={`absolute inset-0 pointer-events-none ${
                generated.glitchState === 'critical' ? 'animate-pulse opacity-10 bg-red-500' :
                generated.glitchState === 'severe' ? 'opacity-5 bg-orange-500' : ''
              }`} />
            )}

            {/* Header */}
            <div className="relative p-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-transparent">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h2 className="text-2xl font-display text-slate-100">{generated.name}</h2>
                    {generated.isGlitchResistant && (
                      <span className="px-2 py-0.5 text-[10px] rounded-full bg-eter-900/40 border border-eter-700 text-eter-400">
                        RESISTENTE
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-raiz-400 font-display">{generated.title}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                    <span>{generated.race}</span>
                    <span className="text-slate-600">|</span>
                    <span>{generated.occupation}</span>
                    <span className="text-slate-600">|</span>
                    <span className={ALL_FACTIONS.find(f => f.value === generated.faction)?.color}>
                      {FACTION_DISPLAY[generated.faction]}
                    </span>
                  </div>
                </div>

                {/* NPC Type Badge */}
                <div className="flex flex-col items-end gap-2">
                  <span className="px-3 py-1.5 rounded-lg bg-slate-700/50 border border-slate-600 text-sm">
                    {ALL_NPC_TYPES.find(t => t.value === generated.npcType)?.icon}{' '}
                    {ALL_NPC_TYPES.find(t => t.value === generated.npcType)?.label}
                  </span>
                  <span className="text-xs text-slate-500">CR {generated.challengeRating}</span>
                </div>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Stats + Combat */}
              <div className="space-y-5">
                {/* Ability Scores */}
                <div>
                  <h3 className="text-xs font-medium text-eter-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-eter-400" />
                    Estadísticas
                  </h3>
                  <div className="space-y-2">
                    {ABILITY_LABELS.map(({ key, abbr }) => {
                      const score = generated.abilityScores[key];
                      return (
                        <div key={key} className="flex items-center gap-3">
                          <span className="w-8 text-[10px] font-mono text-slate-500 text-right">{abbr}</span>
                          <div className="flex-1 h-5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50 relative">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${getScorePercent(score)}%` }}
                              transition={{ duration: 0.6, delay: 0.1 }}
                              className={`absolute inset-y-0 left-0 rounded-full ${
                                score >= 16 ? 'bg-gradient-to-r from-green-600 to-green-500' :
                                score >= 13 ? 'bg-gradient-to-r from-eter-700 to-eter-600' :
                                score >= 10 ? 'bg-gradient-to-r from-slate-600 to-slate-500' :
                                'bg-gradient-to-r from-red-800 to-red-600'
                              }`}
                            />
                          </div>
                          <span className={`w-6 text-sm font-mono font-bold ${getScoreColor(score)}`}>
                            {score}
                          </span>
                          <span className="w-7 text-xs font-mono text-slate-500">
                            {formatMod(score)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Combat Stats */}
                <div className="flex gap-4">
                  <div className="flex-1 text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className="text-2xl font-mono font-bold text-red-400">{generated.hitPoints}</div>
                    <div className="text-[10px] text-slate-500 mt-1">HP</div>
                  </div>
                  <div className="flex-1 text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className="text-2xl font-mono font-bold text-blue-400">{generated.armorClass}</div>
                    <div className="text-[10px] text-slate-500 mt-1">CA</div>
                  </div>
                  <div className="flex-1 text-center p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className={`text-2xl font-mono font-bold ${getGlitchDisplay(generated.glitchState).color}`}>
                      {generated.glitchState === 'none' ? '—' : generated.glitchState.toUpperCase().slice(0, 3)}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">Glitch</div>
                  </div>
                </div>

                {/* Corruption & Hextech */}
                {(generated.corruptionTypes.length > 0 || generated.hextechModifications || generated.zestodinInfection) && (
                  <div>
                    <h3 className="text-xs font-medium text-raiz-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-raiz-400" />
                      Corrupción y Modificaciones
                    </h3>
                    {generated.corruptionTypes.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {generated.corruptionTypes.map(c => (
                          <span key={c} className={`px-2 py-0.5 text-[10px] rounded-full border ${
                            c === 'icor' ? 'bg-purple-900/30 border-purple-700 text-purple-400' :
                            c === 'hextech' ? 'bg-amber-900/30 border-amber-700 text-amber-400' :
                            c === 'abyssal' ? 'bg-red-900/30 border-red-700 text-red-400' :
                            c === 'spore' ? 'bg-green-900/30 border-green-700 text-green-400' :
                            'bg-pink-900/30 border-pink-700 text-pink-400'
                          }`}>
                            {c.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    )}
                    {generated.hextechModifications && (
                      <div className="text-xs text-slate-400 space-y-1 p-2 rounded-lg bg-amber-950/20 border border-amber-900/30">
                        <span className="text-amber-400 font-medium">Hextech ({generated.hextechModifications.dependencyLevel}/10 dependencia)</span>
                        <div className="flex flex-wrap gap-1">
                          {generated.hextechModifications.cyberneticParts.map((part, i) => (
                            <span key={i} className="px-1.5 py-0.5 text-[10px] bg-amber-950/40 rounded text-amber-500/80">
                              {part}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {generated.zestodinInfection && (
                      <div className="text-xs mt-2 p-2 rounded-lg bg-green-950/20 border border-green-900/30">
                        <span className="text-green-400">🍄 Infectado con Zestodin</span>
                        {generated.zestodinInfection.isPainReceptacle && (
                          <span className="ml-2 text-red-400 font-bold">— RECEPTÁCULO DE DOLOR</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column: Personality + Bio */}
              <div className="space-y-5">
                {/* Biography */}
                <div>
                  <h3 className="text-xs font-medium text-raiz-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-raiz-400" />
                    Biografía
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed italic border-l-2 border-raiz-700 pl-3">
                    {generated.biography}
                  </p>
                </div>

                {/* Personality */}
                <div>
                  <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Personalidad</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {generated.personality.map((trait, i) => (
                      <span key={i} className="px-2 py-1 text-xs bg-slate-800 border border-slate-700 rounded-lg text-slate-300">
                        {trait}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Motivations */}
                <div>
                  <h3 className="text-xs font-medium text-green-500 uppercase tracking-wider mb-2">Motivaciones</h3>
                  <ul className="space-y-1">
                    {generated.motivations.map((m, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">▸</span>
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Fears */}
                <div>
                  <h3 className="text-xs font-medium text-amber-500 uppercase tracking-wider mb-2">Miedos</h3>
                  <ul className="space-y-1">
                    {generated.fears.map((f, i) => (
                      <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                        <span className="text-amber-600 mt-0.5">▸</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Secrets */}
                <div>
                  <h3 className="text-xs font-medium text-purple-400 uppercase tracking-wider mb-2">Secretos</h3>
                  <ul className="space-y-1">
                    {generated.secrets.map((s, i) => (
                      <li key={i} className="text-xs text-slate-500 italic flex items-start gap-2">
                        <span className="text-purple-600 mt-0.5">🔒</span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-slate-700/50 bg-slate-800/30 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {saveSuccess && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-sm text-green-400 flex items-center gap-1"
                  >
                    ✅ NPC guardado en la base de datos
                  </motion.span>
                )}
                {saveError && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-sm text-red-400"
                  >
                    ❌ {saveError}
                  </motion.span>
                )}
              </div>

              <div className="flex gap-3">
                <motion.button
                  onClick={handleGenerate}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 text-sm rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700/50 transition-colors"
                >
                  🔄 Regenerar
                </motion.button>
                <motion.button
                  onClick={handleSave}
                  disabled={isSaving || saveSuccess}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`px-5 py-2 text-sm rounded-lg font-medium transition-all ${
                    saveSuccess
                      ? 'bg-green-900/30 border border-green-700 text-green-400 cursor-default'
                      : isSaving
                      ? 'bg-raiz-900/30 border border-raiz-700 text-raiz-400 cursor-wait'
                      : 'bg-raiz-600 hover:bg-raiz-500 text-white border border-raiz-500'
                  }`}
                >
                  {isSaving ? '⏳ Guardando...' : saveSuccess ? '✅ Guardado' : '💾 Guardar en BD'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      {history.length > 1 && (
        <div>
          <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
            Historial de Generación ({history.length - 1} anteriores)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {history.slice(1).map((npc, i) => (
              <motion.button
                key={i}
                onClick={() => {
                  setGenerated(npc);
                  setSaveSuccess(false);
                  setSaveError(null);
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-3 rounded-lg bg-slate-800/40 border border-slate-700/50 hover:border-slate-600 transition-all text-left group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300 font-medium group-hover:text-slate-100 transition-colors">
                    {npc.name}
                  </span>
                  <span className="text-[10px] text-slate-600">CR {npc.challengeRating}</span>
                </div>
                <div className="text-[10px] text-slate-500 mt-1">
                  {npc.race} · {FACTION_DISPLAY[npc.faction]} · {ALL_NPC_TYPES.find(t => t.value === npc.npcType)?.label}
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
