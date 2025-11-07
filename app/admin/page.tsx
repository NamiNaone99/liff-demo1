'use client';

import React, { useState, useEffect } from 'react';
import { reportService } from '../services/reportService';
import { useTranslation } from '../i18n/translations';

interface Farmer {
  lineUserId: string;
  farmName: string;
  registeredAt: string;
  isActive: boolean;
}

export default function AdminPage() {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [loading, setLoading] = useState(true);
  const [newFarmerUserId, setNewFarmerUserId] = useState('');
  const [newFarmerName, setNewFarmerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [language] = useState<'th' | 'en'>('th');

  const t = useTranslation(language);

  useEffect(() => {
    loadFarmers();
  }, []);

  const loadFarmers = async () => {
    setLoading(true);
    try {
      const result = await reportService.getAllFarmers();
      if (result.success && result.farmers) {
        setFarmers(result.farmers as Farmer[]);
      } else {
        setMessage({ type: 'error', text: result.message || 'Failed to load farmers' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to load farmers' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      const result = await reportService.registerFarmer(newFarmerUserId.trim(), newFarmerName.trim());
      
      if (result.success) {
        setMessage({ type: 'success', text: language === 'th' ? 'ลงทะเบียนเกษตรกรสำเร็จ!' : 'Farmer registered successfully!' });
        setNewFarmerUserId('');
        setNewFarmerName('');
        loadFarmers(); // Reload the list
      } else {
        setMessage({ type: 'error', text: result.message });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to register farmer' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">
                {language === 'th' ? '🔐 หน้าผู้ดูแลระบบ' : '🔐 Admin Panel'}
              </h1>
            </div>
            <a
              href="/"
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
            >
              {language === 'th' ? 'กลับหน้าหลัก' : 'Back to Home'}
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            <p className="font-medium">{message.text}</p>
          </div>
        )}

        {/* Register New Farmer Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {language === 'th' ? 'ลงทะเบียนเกษตรกรใหม่' : 'Register New Farmer'}
          </h2>
          <form onSubmit={handleRegisterFarmer} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'th' ? 'LINE User ID' : 'LINE User ID'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="userId"
                  value={newFarmerUserId}
                  onChange={(e) => setNewFarmerUserId(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  placeholder={language === 'th' ? 'กรอก LINE User ID' : 'Enter LINE User ID'}
                  required
                />
              </div>
              <div>
                <label htmlFor="farmName" className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'th' ? 'ชื่อฟาร์ม' : 'Farm Name'} <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="farmName"
                  value={newFarmerName}
                  onChange={(e) => setNewFarmerName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  placeholder={language === 'th' ? 'กรอกชื่อฟาร์ม' : 'Enter farm name'}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !newFarmerUserId.trim() || !newFarmerName.trim()}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {submitting 
                ? (language === 'th' ? 'กำลังลงทะเบียน...' : 'Registering...') 
                : (language === 'th' ? 'ลงทะเบียนเกษตรกร' : 'Register Farmer')}
            </button>
          </form>
        </div>

        {/* Registered Farmers List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800">
              {language === 'th' ? 'รายชื่อเกษตรกรที่ลงทะเบียน' : 'Registered Farmers'}
            </h2>
            <button
              onClick={loadFarmers}
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm"
            >
              {loading 
                ? (language === 'th' ? 'กำลังโหลด...' : 'Loading...') 
                : (language === 'th' ? '🔄 รีเฟรช' : '🔄 Refresh')}
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">{language === 'th' ? 'กำลังโหลด...' : 'Loading...'}</p>
            </div>
          ) : farmers.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">{language === 'th' ? 'ยังไม่มีเกษตรกรที่ลงทะเบียน' : 'No farmers registered yet'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      {language === 'th' ? 'ชื่อฟาร์ม' : 'Farm Name'}
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      {language === 'th' ? 'LINE User ID' : 'LINE User ID'}
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      {language === 'th' ? 'วันที่ลงทะเบียน' : 'Registered Date'}
                    </th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">
                      {language === 'th' ? 'สถานะ' : 'Status'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {farmers.map((farmer, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-800 font-medium">{farmer.farmName}</td>
                      <td className="py-3 px-4 text-gray-600 font-mono text-sm">{farmer.lineUserId}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {farmer.registeredAt ? new Date(farmer.registeredAt).toLocaleDateString(language === 'th' ? 'th-TH' : 'en-US') : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${farmer.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {farmer.isActive 
                            ? (language === 'th' ? 'ใช้งาน' : 'Active') 
                            : (language === 'th' ? 'ไม่ใช้งาน' : 'Inactive')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 text-center">
          <p className="text-gray-500 text-sm">
            {language === 'th' ? 'ระบบจัดการฟาร์มไก่' : 'Chicken Farm Management System'}
          </p>
        </div>
      </footer>
    </div>
  );
}
