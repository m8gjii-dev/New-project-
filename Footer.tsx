import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-800 text-slate-300 py-8 mt-auto">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <div className="flex justify-center space-x-6 space-x-reverse mb-4">
          <a href="https://www.instagram.com/mohamad_arif6" target="_blank" rel="noreferrer" className="hover:text-pink-500 transition-colors text-2xl"><i className="fab fa-instagram"></i></a>
          <a href="https://www.facebook.com/share/1BLtudyJV9/" target="_blank" rel="noreferrer" className="hover:text-blue-500 transition-colors text-2xl"><i className="fab fa-facebook"></i></a>
          <a href="https://t.me/moad08380" target="_blank" rel="noreferrer" className="hover:text-blue-400 transition-colors text-2xl"><i className="fab fa-telegram"></i></a>
        </div>
        <p className="text-sm">جميع الحقوق محفوظة © 2025 - milsa.com</p>
        <p className="text-xs text-slate-500 mt-2">مدعوم بواسطة Google Gemini</p>
      </div>
    </footer>
  );
};

export default Footer;
