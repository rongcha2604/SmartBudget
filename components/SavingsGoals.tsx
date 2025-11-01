import React, { useState, useMemo } from 'react';
import { SavingsGoal } from '../types';
import { Icon } from './Icon';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  onDeleteGoal: (id: string) => void;
}

const GoalCard: React.FC<{
  goal: SavingsGoal;
  onUpdate: (updates: Partial<SavingsGoal>) => void;
  onDelete: () => void;
}> = ({ goal, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editAmount, setEditAmount] = useState('');

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const deadline = new Date(goal.deadline);
  const today = new Date();
  const daysLeft = Math.ceil((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const monthsLeft = Math.max(1, Math.ceil(daysLeft / 30));
  const needPerMonth = Math.max(0, (goal.targetAmount - goal.currentAmount) / monthsLeft);
  
  const isCompleted = goal.currentAmount >= goal.targetAmount;
  const isOverdue = daysLeft < 0 && !isCompleted;

  const handleAddAmount = () => {
    const amount = parseFloat(editAmount);
    if (amount > 0) {
      onUpdate({ currentAmount: goal.currentAmount + amount });
      setEditAmount('');
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md space-y-3">
      {isCompleted && (
        <div className="text-center text-success font-bold animate-pulse">
          🎉 Hoàn thành mục tiêu! 🎉
        </div>
      )}
      
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className="text-3xl">{goal.icon}</div>
          <div>
            <h3 className="font-bold text-lg">{goal.name}</h3>
            <p className="text-xs text-text-secondary dark:text-gray-400">
              {isOverdue ? (
                <span className="text-danger">Quá hạn {Math.abs(daysLeft)} ngày</span>
              ) : (
                `Còn ${daysLeft} ngày (${deadline.toLocaleDateString('vi-VN')})`
              )}
            </p>
          </div>
        </div>
        <button onClick={onDelete} className="p-1 text-gray-400 hover:text-danger rounded-full hover:bg-danger/10">
          <Icon name="delete" className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-sm mb-1">
          <span>{goal.currentAmount.toLocaleString('vi-VN')} ₫</span>
          <span className="font-bold" style={{ color: goal.color }}>{progress.toFixed(0)}%</span>
          <span>{goal.targetAmount.toLocaleString('vi-VN')} ₫</span>
        </div>
        <div className="w-full bg-base-200 dark:bg-gray-700 rounded-full h-3">
          <div
            className="h-3 rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(progress, 100)}%`,
              backgroundColor: goal.color,
            }}
          ></div>
        </div>
      </div>

      {/* Stats */}
      {!isCompleted && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-base-200 dark:bg-gray-700 p-2 rounded-lg">
            <p className="text-xs text-text-secondary dark:text-gray-400">Còn lại</p>
            <p className="font-bold">{(goal.targetAmount - goal.currentAmount).toLocaleString('vi-VN')} ₫</p>
          </div>
          <div className="bg-base-200 dark:bg-gray-700 p-2 rounded-lg">
            <p className="text-xs text-text-secondary dark:text-gray-400">Cần/tháng</p>
            <p className="font-bold">{needPerMonth.toLocaleString('vi-VN')} ₫</p>
          </div>
        </div>
      )}

      {/* Add Amount */}
      {!isEditing ? (
        <button
          onClick={() => setIsEditing(true)}
          className="w-full py-2 bg-primary dark:bg-secondary text-white rounded-lg hover:opacity-90 text-sm"
        >
          + Thêm tiền tiết kiệm
        </button>
      ) : (
        <div className="flex gap-2">
          <input
            type="number"
            value={editAmount}
            onChange={(e) => setEditAmount(e.target.value)}
            placeholder="Số tiền"
            className="flex-1 px-3 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg text-sm"
            autoFocus
          />
          <button
            onClick={handleAddAmount}
            className="px-4 py-2 bg-success text-white rounded-lg hover:opacity-90 text-sm"
          >
            OK
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="px-4 py-2 bg-gray-400 text-white rounded-lg hover:opacity-90 text-sm"
          >
            Hủy
          </button>
        </div>
      )}
    </div>
  );
};

const AddGoalForm: React.FC<{
  onAdd: (goal: Omit<SavingsGoal, 'id'>) => void;
  onCancel: () => void;
}> = ({ onAdd, onCancel }) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🎯');
  const [selectedColor, setSelectedColor] = useState('#8B5CF6');

  const icons = ['🎯', '💰', '🏠', '🚗', '✈️', '📱', '💍', '🎓', '🏖️', '💳'];
  const colors = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#14B8A6', '#6366F1'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && targetAmount && deadline) {
      onAdd({
        name,
        targetAmount: parseFloat(targetAmount),
        currentAmount: 0,
        deadline,
        icon: selectedIcon,
        color: selectedColor,
      });
      setName('');
      setTargetAmount('');
      setDeadline('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-base-100 dark:bg-gray-800 p-4 rounded-xl shadow-md space-y-3">
      <h3 className="font-bold text-lg">Thêm mục tiêu mới</h3>

      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tên mục tiêu (VD: Mua iPhone 16)"
        className="w-full px-3 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
        required
      />

      <input
        type="number"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
        placeholder="Số tiền mục tiêu (VD: 30000000)"
        className="w-full px-3 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
        required
      />

      <input
        type="date"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
        className="w-full px-3 py-2 bg-base-200 dark:bg-gray-700 border-transparent rounded-lg"
        required
      />

      {/* Icon Selection */}
      <div>
        <p className="text-sm text-text-secondary dark:text-gray-400 mb-2">Chọn icon:</p>
        <div className="grid grid-cols-10 gap-2">
          {icons.map((icon) => (
            <button
              key={icon}
              type="button"
              onClick={() => setSelectedIcon(icon)}
              className={`text-2xl p-2 rounded-lg transition-all ${
                selectedIcon === icon ? 'bg-primary dark:bg-secondary scale-110' : 'bg-base-200 dark:bg-gray-700'
              }`}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* Color Selection */}
      <div>
        <p className="text-sm text-text-secondary dark:text-gray-400 mb-2">Chọn màu:</p>
        <div className="grid grid-cols-8 gap-2">
          {colors.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setSelectedColor(color)}
              className={`w-8 h-8 rounded-full transition-all ${
                selectedColor === color ? 'scale-110 ring-2 ring-offset-2 ring-gray-400' : ''
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 py-2 bg-primary dark:bg-secondary text-white rounded-lg hover:opacity-90"
        >
          Thêm mục tiêu
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-gray-400 text-white rounded-lg hover:opacity-90"
        >
          Hủy
        </button>
      </div>
    </form>
  );
};

const SavingsGoals: React.FC<SavingsGoalsProps> = ({ goals, onAddGoal, onUpdateGoal, onDeleteGoal }) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const sortedGoals = useMemo(() => {
    return [...goals].sort((a, b) => {
      const progressA = (a.currentAmount / a.targetAmount) * 100;
      const progressB = (b.currentAmount / b.targetAmount) * 100;
      if (progressA >= 100 && progressB < 100) return 1;
      if (progressA < 100 && progressB >= 100) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });
  }, [goals]);

  const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
  const totalCurrent = goals.reduce((acc, g) => acc + g.currentAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalCurrent / totalTarget) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-primary to-secondary dark:from-gray-800 dark:to-gray-800 dark:border dark:border-primary p-6 rounded-2xl shadow-lg text-white">
        <h2 className="text-xl font-bold mb-2">Tổng mục tiêu</h2>
        <p className="text-3xl font-extrabold">{totalCurrent.toLocaleString('vi-VN')} ₫</p>
        <p className="text-sm opacity-80">/ {totalTarget.toLocaleString('vi-VN')} ₫ ({overallProgress.toFixed(0)}%)</p>
      </div>

      {!showAddForm ? (
        <button
          onClick={() => setShowAddForm(true)}
          className="w-full py-3 bg-primary dark:bg-secondary text-white font-bold rounded-lg hover:opacity-90"
        >
          + Thêm mục tiêu mới
        </button>
      ) : (
        <AddGoalForm
          onAdd={(goal) => {
            onAddGoal(goal);
            setShowAddForm(false);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {sortedGoals.length === 0 ? (
        <p className="text-center text-text-secondary dark:text-gray-400 mt-8">
          Chưa có mục tiêu nào. Thêm mục tiêu đầu tiên để bắt đầu tiết kiệm!
        </p>
      ) : (
        <div className="space-y-4">
          {sortedGoals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onUpdate={(updates) => onUpdateGoal(goal.id, updates)}
              onDelete={() => onDeleteGoal(goal.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default SavingsGoals;

