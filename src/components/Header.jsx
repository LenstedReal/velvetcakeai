'use client';
import { t } from '@/i18n';
import React, { useState } from 'react';
import { Menu, X, Sparkles, User, Image, MessageCircle, LogOut } from 'lucide-react';
import { navLinks } from '../data/mockData';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import CharacterCreator from './CharacterCreator';
import BrandLogo from './BrandLogo';
import LanguageSwitch from './LanguageSwitch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [creatorOpen, setCreatorOpen] = useState(false);
  const { user, logout } = useAuth() || {};
  // Guests are created automatically; they still need the Login / Sign-up buttons.
  const member = user && !user.is_guest ? user : null;

  const handleLogout = () => {
    logout?.();
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0c]/95 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <button className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
            </button>

            <a href="/" className="flex items-center gap-2 min-w-0" aria-label={t("Velvet Cake AI — home")}>
              <BrandLogo size="md" />
              <span className="hidden sm:inline-flex px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/30 rounded text-emerald-400 text-xs font-bold">{t("100% FREE")}</span>
            </a>

            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <a key={link.name} href={link.href} className="text-white/70 hover:text-white transition-colors font-medium text-sm">{t(link.name)}</a>
              ))}
              <a href="/live-action" className="text-pink-400 hover:text-pink-300 transition-colors font-medium flex items-center gap-1.5 text-sm">
                <Sparkles className="w-4 h-4" /> {t("Live Action")}
              </a>
              <a href="/roleplay" className="text-white/70 hover:text-white transition-colors font-medium text-sm">{t("Roleplay")}</a>
              <a href="/roulette" className="text-white/70 hover:text-white transition-colors font-medium text-sm">{t("Roulette")}</a>
              <a href="/generate" className="text-white/70 hover:text-white transition-colors font-medium flex items-center gap-1.5 text-sm">
                <Image className="w-4 h-4" /> {t("Generate")}
              </a>
              <button onClick={() => setCreatorOpen(true)} className="text-pink-400 hover:text-pink-300 transition-colors font-medium flex items-center gap-1.5 text-sm">
                <Sparkles className="w-4 h-4" /> {t("Create AI")}
              </button>
              <a href="/gallery" className="text-white/70 hover:text-white transition-colors font-medium text-sm">{t("Gallery")}</a>
            </nav>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSwitch className="hidden sm:inline-flex" />
              {member ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors">
                      <img src={member.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                      <span className="hidden sm:block text-white text-sm font-medium">{member.name}</span>
                      <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 bg-purple-500/20 rounded-full text-purple-300 text-xs">
                        {t("Lv.")}{member.level}
                      </span>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-[#1a1a2e] border-white/10">
                    <div className="px-3 py-2 border-b border-white/10">
                      <p className="text-white font-medium">{member.name}</p>
                      <p className="text-white/50 text-sm">{member.email}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-pink-500 to-purple-500" style={{ width: `${(member.xp % 1000) / 10}%` }} />
                        </div>
                        <span className="text-white/50 text-xs">{member.xp} XP</span>
                      </div>
                    </div>
                    <DropdownMenuItem className="text-white hover:bg-white/10 cursor-pointer" asChild>
                      <a href="/my-ai"><MessageCircle className="w-4 h-4 mr-2" /> {t("My AI Characters")}</a>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-white hover:bg-white/10 cursor-pointer" asChild>
                      <a href="/gallery"><Image className="w-4 h-4 mr-2" /> {t("Gallery")}</a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/10" />
                    <DropdownMenuItem className="text-red-400 hover:bg-red-500/10 cursor-pointer" onClick={handleLogout}>
                      <LogOut className="w-4 h-4 mr-2" /> {t("Logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" className="hidden sm:flex text-white/70 hover:text-white hover:bg-white/10 text-sm"
                    onClick={() => { setAuthMode('login'); setAuthModalOpen(true); }}>
                    {t("Login")}
                  </Button>
                  <Button className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white border-0 px-4 py-2 rounded-full font-medium text-sm"
                    onClick={() => { setAuthMode('signup'); setAuthModalOpen(true); }}>
                    {t("Start Free")}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0a0a0c] border-t border-white/5">
            <nav className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <a key={link.name} href={link.href} className="block px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg">{t(link.name)}</a>
              ))}
              <button onClick={() => { setCreatorOpen(true); setMobileMenuOpen(false); }}
                className="block w-full text-left px-4 py-3 text-pink-400 hover:bg-white/5 rounded-lg">
                <Sparkles className="w-4 h-4 inline mr-2" /> {t("Create AI")}
              </button>
              <a href="/gallery" className="block px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg">
                <Image className="w-4 h-4 inline mr-2" /> {t("Gallery")}
              </a>
              {[['/live-action', t("Live Action")], ['/roleplay', t("Roleplay")], ['/roulette', t("Roulette")], ['/generate', t("Generate")]].map(([href, label]) => (
                <a key={href} href={href} className="block px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg">{label}</a>
              ))}
              {!member && (
                <button onClick={() => { setAuthMode('login'); setAuthModalOpen(true); setMobileMenuOpen(false); }}
                  className="block w-full text-left px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 rounded-lg">
                  <User className="w-4 h-4 inline mr-2" /> {t("Login")}
                </button>
              )}
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-white/50 text-sm">{t("Language")}</span>
                <LanguageSwitch />
              </div>
            </nav>
          </div>
        )}
      </header>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} mode={authMode} setMode={setAuthMode} />
      <CharacterCreator isOpen={creatorOpen} onClose={() => setCreatorOpen(false)} />
    </>
  );
};

export default Header;
