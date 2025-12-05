import React from 'react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setView }) => {
  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 to-blue-500 shadow-lg text-white">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="font-extrabold text-2xl tracking-wide flex items-center gap-2 cursor-pointer" onClick={() => setView(AppView.HOME)}>
            <i className="fas fa-robot"></i>
            <span>Milsa AI</span>
          </div>
          
          <div className="flex space-x-4 space-x-reverse">
             <button 
              onClick={() => setView(AppView.HOME)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === AppView.HOME ? 'bg-blue-700' : 'hover:bg-blue-400'}`}
            >
              الرئيسية
            </button>
            <button 
              onClick={() => setView(AppView.NIKO)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === AppView.NIKO ? 'bg-blue-700' : 'hover:bg-blue-400'}`}
            >
              المساعد نيكو
            </button>
            <button 
              onClick={() => setView(AppView.RECOVERY)}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${currentView === AppView.RECOVERY ? 'bg-blue-700' : 'hover:bg-blue-400'}`}
            >
              استرجاع الحساب
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
