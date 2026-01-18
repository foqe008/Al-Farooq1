
import React, { useState } from 'react';
import { User, Shield, UserPlus, Trash2, Edit3, Key } from 'lucide-react';
import { User as UserType, UserRole } from '../types';
import ConfirmModal from './ConfirmModal';

interface UserManagementProps {
  users: UserType[];
  onAddUser: (user: Omit<UserType, 'id'>) => void;
  onUpdateUser: (id: string, updates: Partial<UserType>) => void;
  onDeleteUser: (id: string) => void;
  currentUserId: string;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser, currentUserId }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '', fullName: '', role: 'USER' as UserRole });
  const [editingId, setEditingId] = useState<string | null>(null);

  // حالة حذف المستخدم
  const [userToDelete, setUserToDelete] = useState<UserType | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdateUser(editingId, formData);
      setEditingId(null);
    } else {
      onAddUser(formData);
    }
    setFormData({ username: '', password: '', fullName: '', role: 'USER' });
    setIsAdding(false);
  };

  const startEdit = (user: UserType) => {
    setEditingId(user.id);
    setFormData({ username: user.username, password: user.password, fullName: user.fullName, role: user.role });
    setIsAdding(true);
  };

  const confirmDeleteUser = () => {
    if (userToDelete) {
      onDeleteUser(userToDelete.id);
      setUserToDelete(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* نافذة تأكيد حذف المستخدم */}
      <ConfirmModal 
        isOpen={!!userToDelete}
        title="تأكيد حذف الموظف"
        message={`هل أنت متأكد من رغبتك في حذف حساب الموظف "${userToDelete?.fullName}"؟ لن يتمكن من تسجيل الدخول للنظام بعد الآن.`}
        onConfirm={confirmDeleteUser}
        onCancel={() => setUserToDelete(null)}
        confirmText="نعم، حذف الحساب"
        cancelText="إلغاء"
        type="danger"
      />

      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
              <Shield size={24} />
            </div>
            {editingId ? 'تعديل بيانات مستخدم' : 'إدارة حسابات الموظفين'}
          </h3>
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all font-bold flex items-center gap-2"
            >
              <UserPlus size={18} />
              إضافة موظف جديد
            </button>
          )}
        </div>

        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-slate-50 p-6 rounded-2xl border border-dashed border-slate-300 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">الاسم الكامل</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">اسم المستخدم</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">كلمة المرور</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">الصلاحية</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
                >
                  <option value="USER">موظف (USER)</option>
                  <option value="ADMIN">مدير (ADMIN)</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700">
                {editingId ? 'حفظ التعديلات' : 'إنشاء الحساب'}
              </button>
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="bg-slate-200 text-slate-600 px-6 py-3 rounded-xl font-bold hover:bg-slate-300">
                إلغاء
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-slate-500 font-bold">
              <tr>
                <th className="p-4">الاسم</th>
                <th className="p-4">اسم المستخدم</th>
                <th className="p-4">الصلاحية</th>
                <th className="p-4 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50 group transition-colors">
                  <td className="p-4 font-bold text-slate-700">{user.fullName}</td>
                  <td className="p-4 font-mono text-slate-500">{user.username}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black ${user.role === 'ADMIN' ? 'bg-amber-100 text-amber-700' : 'bg-indigo-100 text-indigo-700'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => startEdit(user)} className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                        <Edit3 size={18} />
                      </button>
                      {user.username !== 'ADMIN' && (
                        <button onClick={() => setUserToDelete(user)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg">
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
