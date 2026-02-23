import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  UserGroupIcon,
  UsersIcon,
  MapPinIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  Cog6ToothIcon,
  RectangleStackIcon,
  SparklesIcon,
  BoltIcon,
} from '@heroicons/react/24/outline';
import { GlobalSearchBar } from '../search';
import { useGlitch } from '../../contexts/GlitchContext';

/**
 * Sidebar de navegación principal
 * Incluye barra de búsqueda global inteligente
 * Estilo Tecno-Fantasía Gótica con tema de "Crónicas del Éter y la Raíz"
 */
export default function Sidebar() {
  const { glitchLevel, isGlitchIntense } = useGlitch();

  const navItems = [
    { path: '/', icon: HomeIcon, label: 'Dashboard', description: 'Vista general' },
    { path: '/characters', icon: UserGroupIcon, label: 'Personajes', description: 'PCs del grupo' },
    { path: '/npcs', icon: UsersIcon, label: 'NPCs', description: 'Personajes no jugadores' },
    { path: '/locations', icon: MapPinIcon, label: 'Locaciones', description: 'Lugares de Othloria' },
    { path: '/quests', icon: ClipboardDocumentListIcon, label: 'Misiones', description: 'Quests activas' },
    { path: '/items', icon: CubeIcon, label: 'Items', description: 'Objetos y equipo' },
    { path: '/decks', icon: RectangleStackIcon, label: 'Mazos', description: 'Cartas y mazos' },
    { path: '/generators', icon: SparklesIcon, label: 'Generadores', description: 'Botín, items mágicos y NPCs' },
    { path: '/combat', icon: BoltIcon, label: 'Combate', description: 'Portal de encuentros' },
  ];

  return (
    <aside className={`sidebar ${isGlitchIntense ? 'glitch-scanline' : ''}`}>
      {/* Header */}
      <div className="p-6 border-b border-slate-800">
        <h1 className={`font-display text-xl text-eter-400 ${isGlitchIntense ? 'glitch-effect' : 'icor-text'}`}>
          Crónicas del Éter
        </h1>
        <p className="text-sm text-raiz-400 font-display">
          y la Raíz
        </p>
        <p className="text-xs text-slate-500 mt-2">
          Sistema de Campaña D&D 5e
        </p>

        {/* Glitch Indicator */}
        {glitchLevel > 0 && (
          <div className="mt-3 flex items-center gap-2">
            <div
              className={`h-2 w-2 rounded-full ${
                glitchLevel >= 70
                  ? 'bg-red-500 animate-pulse'
                  : glitchLevel >= 40
                  ? 'bg-yellow-500'
                  : 'bg-glitch-cyan'
              }`}
            />
            <span className="text-xs text-slate-500">
              Glitch: {glitchLevel}%
            </span>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <GlobalSearchBar />

      {/* Navigation */}
      <nav className="py-2 flex-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''}`
            }
          >
            <item.icon className="w-5 h-5 mr-3" />
            <div>
              <span className="block">{item.label}</span>
              <span className="text-xs text-slate-500">{item.description}</span>
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <button className="sidebar-item w-full">
          <Cog6ToothIcon className="w-5 h-5 mr-3" />
          <span>Configuración</span>
        </button>

        <div className="mt-4 text-center text-xs text-slate-600">
          <p>Niveles 1-14</p>
          <p>Tecno-Fantasía Gótica</p>
        </div>
      </div>
    </aside>
  );
}
