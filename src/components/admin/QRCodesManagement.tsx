import { useState, useEffect } from 'react';
import { Plus, Download, Trash2 } from 'lucide-react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';
import QRCode from 'qrcode';

interface Table {
  id: string;
  number: string;
  qrCode: string;
}

export function QRCodesManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTables();
  }, []);

  async function fetchTables() {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/tables`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTables(data);
      }
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!newTableNumber.trim()) return;

    try {
      const menuUrl = `${window.location.origin}/menu/${newTableNumber}`;
      const qrCodeDataUrl = await QRCode.toDataURL(menuUrl, {
        width: 500,
        margin: 2
      });

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/tables`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            number: newTableNumber,
            qrCode: qrCodeDataUrl
          })
        }
      );

      if (response.ok) {
        setShowModal(false);
        setNewTableNumber('');
        fetchTables();
      }
    } catch (error) {
      console.error('Failed to create table:', error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Stolni o\'chirmoqchimisiz?')) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d04ed98f/tables/${id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        fetchTables();
      }
    } catch (error) {
      console.error('Failed to delete table:', error);
    }
  }

  function downloadQRCode(table: Table) {
    const link = document.createElement('a');
    link.download = `stol-${table.number}.png`;
    link.href = table.qrCode;
    link.click();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-gray-900">QR Kodlar</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Yangi stol
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {tables.map(table => (
            <div key={table.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="aspect-square bg-gray-50 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                <img
                  src={table.qrCode}
                  alt={`Stol ${table.number}`}
                  className="w-full h-full object-contain p-4"
                />
              </div>
              <h3 className="text-gray-900 text-center mb-4">Stol #{table.number}</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadQRCode(table)}
                  className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Yuklab olish
                </button>
                <button
                  onClick={() => handleDelete(table.id)}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
          <div
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-gray-900 mb-6">Yangi stol yaratish</h2>
            
            <div className="mb-6">
              <label className="block text-gray-700 mb-2">Stol raqami</label>
              <input
                type="text"
                value={newTableNumber}
                onChange={(e) => setNewTableNumber(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="1"
                autoFocus
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                onClick={handleCreate}
                className="flex-1 bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-colors"
              >
                Yaratish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
