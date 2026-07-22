import { Bell, Menu, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/theme-provider';

interface HeaderProps { onMenuClick: () => void; }

export default function Header({ onMenuClick }: HeaderProps) {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <header className="flex h-14 flex-shrink-0 items-center gap-3 border-b border-white/40 bg-white/65 backdrop-blur-md px-4 md:px-5">
      <button onClick={onMenuClick} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 md:hidden">
        <Menu size={18} />
      </button>

      {/* Left: logo + greeting */}
      <div className="hidden md:flex items-center gap-3 min-w-0 mr-2">
        <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full ring-2 ring-violet-200 flex-shrink-0">
          <img src="/adyapan-logo.png" alt="Adyapan" className="h-full w-full object-cover" />
        </div>
        <span className="text-[13px] font-semibold text-gray-700">
          Hi, <span className="text-gray-900">{user?.name}</span>
        </span>
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          className="h-9 w-full rounded-xl border border-white/50 bg-white/50 pl-9 pr-4 text-[13px] text-gray-700 placeholder-gray-400 outline-none focus:border-violet-400/50 focus:bg-white/80 focus:ring-2 focus:ring-violet-100 transition backdrop-blur-sm"
        />
      </div>

      <div className="ml-auto flex items-center gap-1">
        {/* Theme */}
        <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded-lg p-2 text-gray-600 hover:bg-white/50 transition">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-gray-600 hover:bg-white/50 transition">
          <Bell size={16} />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-violet-500" />
        </button>

        {/* Avatar */}
        <div className="ml-1 flex items-center gap-2 pl-2 border-l border-white/40">
          <div className="hidden text-right sm:block">
            <p className="text-[12px] font-semibold leading-tight text-gray-800">{user?.name}</p>
            <p className="text-[11px] capitalize text-violet-600 font-medium">{user?.role?.toLowerCase()}</p>
          </div>
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white bg-violet-600">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
