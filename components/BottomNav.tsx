import React from 'react';
import { Screen } from '../types';
import { Icon, IconName } from './Icon';

interface BottomNavProps {
  activeScreen: Screen;
  setActiveScreen: (screen: Screen) => void;
  onAddClick: () => void;
}

const NavItem: React.FC<{
  screen: Screen;
  icon: IconName;
  label: string;
  isActive: boolean;
  onClick: () => void;
}> = ({ screen, icon, label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center justify-center flex-1 transition-all duration-200 min-w-0 ${
      isActive 
        ? 'text-brand dark:text-brand-light' 
        : 'text-gray-500 dark:text-gray-400 hover:text-brand dark:hover:text-brand-light'
    }`}
    aria-label={label}
  >
    <div className={`relative flex items-center justify-center p-2 rounded-lg transition-all duration-200 ${
      isActive 
        ? 'bg-brand/10 dark:bg-brand-light/20 scale-105' 
        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
    }`}>
      <Icon name={icon} className={`w-6 h-6 transition-all ${isActive ? 'scale-110' : ''}`} />
    </div>
    <span className={`hidden sm:inline-block text-xs font-medium mt-1 transition-all ${
      isActive ? 'font-bold' : ''
    }`}>{label}</span>
  </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeScreen, setActiveScreen, onAddClick }) => {
  const navItems: { screen: Screen; icon: IconName; label: string }[] = [
    { screen: 'dashboard', icon: 'home', label: 'Tổng quan' },
    { screen: 'accounts', icon: 'wallet', label: 'Tài khoản' },
    { screen: 'budgets', icon: 'budgets', label: 'Ngân sách' },
    { screen: 'transactions', icon: 'calendar', label: 'Lịch sử' },
    { screen: 'reports', icon: 'reports', label: 'Báo cáo' },
    { screen: 'settings', icon: 'settings', label: 'Cài đặt' },
  ];

  return (
    <>
      {/* Floating Add Button - Responsive */}
      <button
        onClick={onAddClick}
        className="fixed bottom-20 sm:bottom-20 md:bottom-24 right-4 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-brand to-brand-light text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl hover:scale-110 active:scale-95 transition-all duration-200 z-40"
        aria-label="Thêm giao dịch"
      >
        <Icon name="add" className="w-6 h-6 sm:w-7 sm:h-7" />
      </button>

      {/* Bottom Navigation */}
      <div className="flex-shrink-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="flex items-center justify-around h-14 sm:h-16 max-w-screen-xl mx-auto px-2 sm:px-0">
          {navItems.map((item) => (
            <NavItem
              key={item.screen}
              {...item}
              isActive={activeScreen === item.screen}
              onClick={() => setActiveScreen(item.screen)}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default BottomNav;
