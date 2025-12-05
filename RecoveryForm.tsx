import React, { useState } from 'react';

const RecoveryForm: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    try {
      const response = await fetch('https://formspree.io/f/xdkggygw', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        setSuccess(true);
        form.reset();
      } else {
        alert('حدث خطأ أثناء الإرسال. يرجى المحاولة لاحقاً.');
      }
    } catch (error) {
       alert('حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-blue-600 p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">نموذج استرجاع الحساب</h2>
          <p className="text-blue-100">يرجى تعبئة البيانات بدقة لمساعدتنا في استعادة حسابك</p>
        </div>

        <div className="p-8">
          {success ? (
            <div className="text-center py-10 animate-fade-in">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-check text-4xl text-green-600"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">تم استلام طلبك بنجاح!</h3>
              <p className="text-gray-600">سيقوم فريق الدعم بمراجعة طلبك والتواصل معك قريباً.</p>
              <button 
                onClick={() => setSuccess(false)}
                className="mt-6 text-blue-600 font-bold hover:underline"
              >
                إرسال طلب آخر
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="old_email" className="block text-sm font-bold text-gray-700 mb-2">البريد الإلكتروني المفقود</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <i className="fas fa-envelope text-gray-400"></i>
                  </div>
                  <input
                    type="email"
                    id="old_email"
                    name="البريد_القديم"
                    required
                    className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                    placeholder="example@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="old_password" className="block text-sm font-bold text-gray-700 mb-2">كلمة المرور القديمة (إن وجدت)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <i className="fas fa-lock text-gray-400"></i>
                  </div>
                  <input
                    type="password"
                    id="old_password"
                    name="كلمة_المرور_القديمة"
                    required
                    className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="issue_description" className="block text-sm font-bold text-gray-700 mb-2">وصف المشكلة بالتفصيل</label>
                <textarea
                  id="issue_description"
                  name="وصف_المشكلة"
                  rows={4}
                  required
                  className="block w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow resize-none"
                  placeholder="اشرح كيف فقدت الوصول إلى الحساب..."
                ></textarea>
              </div>

              <div>
                <label htmlFor="contact_email" className="block text-sm font-bold text-gray-700 mb-2">بريد إلكتروني للتواصل معك</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <i className="fas fa-at text-gray-400"></i>
                  </div>
                  <input
                    type="email"
                    id="contact_email"
                    name="بريد_التواصل"
                    required
                    className="block w-full pr-10 pl-3 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                    placeholder="contact@email.com"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-lg font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <i className="fas fa-spinner fa-spin ml-2"></i> جاري الإرسال...
                  </span>
                ) : (
                  'إرسال الطلب'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecoveryForm;
