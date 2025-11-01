import React, { useState } from 'react';
import { Account, AccountType } from '../types';
import { Icon } from './Icon';
import { ACCOUNT_TYPE_CONFIG } from '../constants';
import { AdjustBalanceModal } from './AdjustBalanceModal';

interface AccountsProps {
  accounts: Account[];
  onAddAccount: (account: Omit<Account, 'id' | 'balance'>) => void;
  onUpdateAccount: (id: string, account: Omit<Account, 'id' | 'balance'>) => void;
  onDeleteAccount: (id: string) => void;
  onTransfer: (fromAccountId: string, toAccountId: string, amount: number, note: string) => void;
  onAdjustBalance: (accountId: string, newBalance: number, password: string, note: string) => void;
}

const Accounts: React.FC<AccountsProps> = ({
  accounts,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  onTransfer,
  onAdjustBalance,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [adjustingAccount, setAdjustingAccount] = useState<Account | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'CASH' as AccountType,
    color: '#10B981',
    icon: 'cash',
    description: '',
  });

  const [transferData, setTransferData] = useState({
    fromAccountId: '',
    toAccountId: '',
    amount: 0,
    note: '',
  });

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      type: 'CASH',
      color: '#10B981',
      icon: 'cash',
      description: '',
    });
    setEditingAccount(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (account: Account) => {
    setFormData({
      name: account.name,
      type: account.type,
      color: account.color,
      icon: account.icon,
      description: account.description || '',
    });
    setEditingAccount(account);
    setShowAddModal(true);
  };

  const handleSaveAccount = () => {
    if (!formData.name.trim()) {
      alert('Vui lòng nhập tên tài khoản!');
      return;
    }

    if (editingAccount) {
      onUpdateAccount(editingAccount.id, formData);
    } else {
      onAddAccount(formData);
    }
    setShowAddModal(false);
  };

  const handleTransfer = () => {
    if (!transferData.fromAccountId || !transferData.toAccountId) {
      alert('Vui lòng chọn tài khoản nguồn và đích!');
      return;
    }
    if (transferData.fromAccountId === transferData.toAccountId) {
      alert('Không thể chuyển tiền vào cùng một tài khoản!');
      return;
    }
    if (transferData.amount <= 0) {
      alert('Số tiền phải lớn hơn 0!');
      return;
    }

    const fromAccount = accounts.find(a => a.id === transferData.fromAccountId);
    if (fromAccount && fromAccount.balance < transferData.amount) {
      alert('Số dư không đủ để chuyển!');
      return;
    }

    onTransfer(
      transferData.fromAccountId,
      transferData.toAccountId,
      transferData.amount,
      transferData.note || 'Chuyển tiền giữa tài khoản'
    );

    setShowTransferModal(false);
    setTransferData({ fromAccountId: '', toAccountId: '', amount: 0, note: '' });
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Tài khoản của tôi</h2>
          <p className="text-sm text-text-secondary dark:text-gray-400">
            Tổng số dư: {totalBalance.toLocaleString('vi-VN')}₫
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowTransferModal(true)}
            className="p-2 bg-secondary text-white rounded-lg hover:bg-secondary/80 transition-colors"
          >
            <Icon name="transfer" className="w-5 h-5" />
          </button>
          <button
            onClick={handleOpenAddModal}
            className="p-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors"
          >
            <Icon name="add" className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Accounts List */}
      <div className="grid gap-4">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="bg-base-100 dark:bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="p-4" style={{ borderLeft: `4px solid ${account.color}` }}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: account.color }}
                  >
                    <Icon name={account.icon as any} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{account.name}</h3>
                    <p className="text-xs text-text-secondary dark:text-gray-400">
                      {ACCOUNT_TYPE_CONFIG[account.type]?.label || account.type}
                    </p>
                    {account.description && (
                      <p className="text-xs text-text-secondary dark:text-gray-500 mt-1">
                        {account.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-2xl font-bold" style={{ color: account.color }}>
                      {account.balance.toLocaleString('vi-VN')}₫
                    </p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => {
                        setAdjustingAccount(account);
                        setShowAdjustModal(true);
                      }}
                      className="p-1.5 hover:bg-brand/10 text-brand rounded transition-colors"
                      title="Điều chỉnh số dư"
                    >
                      <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEditModal(account)}
                      className="p-1.5 hover:bg-base-200 dark:hover:bg-gray-700 rounded transition-colors"
                      title="Sửa thông tin"
                    >
                      <Icon name="settings" className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Xóa tài khoản "${account.name}"?`)) {
                          onDeleteAccount(account.id);
                        }
                      }}
                      className="p-1.5 hover:bg-danger/10 text-danger rounded transition-colors"
                      title="Xóa"
                    >
                      <Icon name="delete" className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {accounts.length === 0 && (
          <div className="text-center py-12 text-text-secondary dark:text-gray-400">
            <Icon name="wallet" className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>Chưa có tài khoản nào</p>
            <p className="text-sm">Nhấn nút + để thêm tài khoản</p>
          </div>
        )}
      </div>

      {/* Add/Edit Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">
              {editingAccount ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Tên tài khoản *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="VD: Ví Momo"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Loại tài khoản</label>
                <select
                  value={formData.type}
                  onChange={(e) => {
                    const type = e.target.value as AccountType;
                    setFormData({
                      ...formData,
                      type,
                      color: ACCOUNT_TYPE_CONFIG[type].color,
                      icon: ACCOUNT_TYPE_CONFIG[type].icon,
                    });
                  }}
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                >
                  {Object.entries(ACCOUNT_TYPE_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Màu sắc</label>
                <div className="flex gap-2">
                  {['#10B981', '#3B82F6', '#F59E0B', '#EC4899', '#8B5CF6', '#EF4444'].map((color) => (
                    <button
                      key={color}
                      onClick={() => setFormData({ ...formData, color })}
                      className={`w-10 h-10 rounded-full border-2 ${
                        formData.color === color ? 'border-gray-900 dark:border-white' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Mô tả (tùy chọn)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="VD: Ví điện tử Momo"
                  rows={2}
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveAccount}
                className="flex-1 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark transition-colors"
              >
                {editingAccount ? 'Cập nhật' : 'Thêm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Balance Modal */}
      {showAdjustModal && adjustingAccount && (
        <AdjustBalanceModal
          account={adjustingAccount}
          onAdjust={(accountId, newBalance, password, note) => {
            onAdjustBalance(accountId, newBalance, password, note);
            setShowAdjustModal(false);
            setAdjustingAccount(null);
          }}
          onCancel={() => {
            setShowAdjustModal(false);
            setAdjustingAccount(null);
          }}
        />
      )}

      {/* Transfer Modal */}
      {showTransferModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-base-100 dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Chuyển tiền giữa tài khoản</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Từ tài khoản *</label>
                <select
                  value={transferData.fromAccountId}
                  onChange={(e) => setTransferData({ ...transferData, fromAccountId: e.target.value })}
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                >
                  <option value="">-- Chọn tài khoản --</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.balance.toLocaleString('vi-VN')}₫)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-center">
                <Icon name="transfer" className="w-6 h-6 text-secondary" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Đến tài khoản *</label>
                <select
                  value={transferData.toAccountId}
                  onChange={(e) => setTransferData({ ...transferData, toAccountId: e.target.value })}
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                >
                  <option value="">-- Chọn tài khoản --</option>
                  {accounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({acc.balance.toLocaleString('vi-VN')}₫)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Số tiền *</label>
                <input
                  type="number"
                  value={transferData.amount || ''}
                  onChange={(e) => setTransferData({ ...transferData, amount: Number(e.target.value) })}
                  placeholder="Nhập số tiền"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Ghi chú</label>
                <input
                  type="text"
                  value={transferData.note}
                  onChange={(e) => setTransferData({ ...transferData, note: e.target.value })}
                  placeholder="VD: Chuyển tiền về Momo"
                  className="w-full px-3 py-2 border border-base-300 dark:border-gray-600 rounded-lg bg-base-100 dark:bg-gray-700"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={() => setShowTransferModal(false)}
                className="flex-1 py-2 border border-base-300 dark:border-gray-600 rounded-lg hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleTransfer}
                className="flex-1 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/80 transition-colors"
              >
                Chuyển tiền
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(Accounts);

