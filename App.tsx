import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RecoveryForm from './components/RecoveryForm';
import NikoAssistant from './components/NikoAssistant';
import { AppView, Review } from './types';
import { REVIEWS } from './constants';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);

  const renderContent = () => {
    switch (currentView) {
      case AppView.RECOVERY:
        return (
          <div className="py-10 px-4 animate-fade-in-up">
            <RecoveryForm />
          </div>
        );
      case AppView.NIKO:
        return (
          <div className="py-10 px-4 max-w-4xl mx-auto animate-fade-in-up">
            <NikoAssistant />
          </div>
        );
      case AppView.HOME:
      default:
        return (
          <div className="animate-fade-in">
             {/* Hero Section */}
             <div className="bg-gradient-to-b from-blue-600 to-blue-800 text-white py-20 px-4 text-center">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                        استعد حسابك بأمان مع <br/> <span className="text-yellow-400">المساعد الذكي نيكو</span>
                    </h1>
                    <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                        منصة متطورة مدعومة بالذكاء الاصطناعي لمساعدتك في حل مشاكل حساباتك التقنية بسرعة وكفاءة عالية.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <button 
                            onClick={() => setCurrentView(AppView.RECOVERY)}
                            className="bg-white text-blue-700 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition shadow-lg"
                        >
                            استرجاع الحساب الآن
                        </button>
                        <button 
                            onClick={() => setCurrentView(AppView.NIKO)}
                            className="bg-blue-500/30 backdrop-blur-sm border-2 border-white/50 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition"
                        >
                            تحدث مع نيكو
                        </button>
                    </div>
                </div>
             </div>

             {/* Features / About */}
             <div className="max-w-6xl mx-auto px-4 py-16">
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="bg-white p-6 rounded-2xl shadow-md text-center hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600 text-3xl">
                            <i className="fas fa-shield-alt"></i>
                        </div>
                        <h3 className="text-xl font-bold mb-2">حماية وأمان</h3>
                        <p className="text-gray-600">نستخدم أحدث التقنيات لضمان سرية بياناتك واسترجاع حسابك بطرق آمنة.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-md text-center hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600 text-3xl">
                            <i className="fas fa-brain"></i>
                        </div>
                        <h3 className="text-xl font-bold mb-2">ذكاء اصطناعي</h3>
                        <p className="text-gray-600">المساعد نيكو يعمل على مدار الساعة لتحليل مشكلتك وتقديم الحلول الفورية.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-md text-center hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-green-600 text-3xl">
                            <i className="fas fa-bolt"></i>
                        </div>
                        <h3 className="text-xl font-bold mb-2">سرعة الإنجاز</h3>
                        <p className="text-gray-600">نقدر وقتك، لذا صممنا نظامنا ليكون سريع الاستجابة وفعالاً.</p>
                    </div>
                </div>
             </div>

             {/* Reviews */}
             <div className="bg-slate-100 py-16">
                <div className="max-w-6xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12 text-slate-800">آراء المستخدمين</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {REVIEWS.map((review, idx) => (
                            <div key={idx} className="bg-white p-6 rounded-xl shadow-sm">
                                <div className="flex items-center gap-2 mb-3 text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <i key={i} className={`fas fa-star ${i < review.rating ? '' : 'text-gray-300'}`}></i>
                                    ))}
                                </div>
                                <p className="text-gray-600 mb-4 h-16 overflow-hidden">"{review.comment}"</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                        <i className="fas fa-user text-xs"></i>
                                    </div>
                                    <span className="font-bold text-sm text-gray-800">{review.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-tajawal">
      <style>{`
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fadeInUp 0.5s ease-out forwards;
        }
        .animate-fade-in {
            animation: fadeInUp 0.5s ease-out forwards;
        }
      `}</style>
      <Navbar currentView={currentView} setView={setCurrentView} />
      <main className="flex-grow">
        {renderContent()}
      </main>
      <Footer />
    </div>
  );
};

export default App;
