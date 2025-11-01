import React, { useState, useMemo } from 'react';
import { Icon } from './Icon';
import { Toast } from '../types';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  timestamp: string;
  read: boolean;
}

interface NotificationCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onClearAll: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearAll,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter(n => !n.read);
    }
    return notifications;
  }, [notifications, filter]);

  const getIcon = (type: Notification['type']): 'info' | 'check' | 'warning' | 'danger' => {
    switch (type) {
      case 'success': return 'check';
      case 'warning': return 'warning';
      case 'danger': return 'danger';
      default: return 'info';
    }
  };

  const getBgColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'bg-success/10 dark:bg-success/20';
      case 'warning': return 'bg-yellow-500/10 dark:bg-yellow-500/20';
      case 'danger': return 'bg-danger/10 dark:bg-danger/20';
      default: return 'bg-blue-500/10 dark:bg-blue-500/20';
    }
  };

  const getTextColor = (type: Notification['type']) => {
    switch (type) {
      case 'success': return 'text-success';
      case 'warning': return 'text-yellow-500';
      case 'danger': return 'text-danger';
      default: return 'text-blue-500';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <div className="relative">
      {/* Bell Icon Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-base-200 dark:hover:bg-gray-700 transition-colors"
      >
        <Icon name="lightbulb" className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-danger text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          ></div>
          
          <div className="absolute right-0 top-12 z-50 w-80 max-h-96 bg-base-100 dark:bg-gray-800 rounded-xl shadow-2xl border border-base-300 dark:border-gray-700 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-base-300 dark:border-gray-700">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-lg">Thông báo</h3>
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-base-200 dark:hover:bg-gray-700 rounded-full">
                  <Icon name="close" className="w-5 h-5" />
                </button>
              </div>

              {/* Filter tabs */}
              <div className="flex gap-2">
                <button
                  onClick={() => setFilter('all')}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'all' ? 'bg-brand text-white' : 'bg-base-200 dark:bg-gray-700'
                  }`}
                >
                  Tất cả ({notifications.length})
                </button>
                <button
                  onClick={() => setFilter('unread')}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filter === 'unread' ? 'bg-brand text-white' : 'bg-base-200 dark:bg-gray-700'
                  }`}
                >
                  Chưa đọc ({unreadCount})
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="overflow-y-auto max-h-64">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center text-text-secondary dark:text-gray-400">
                  <Icon name="check" className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Không có thông báo</p>
                </div>
              ) : (
                filteredNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => !notification.read && onMarkAsRead(notification.id)}
                    className={`p-4 border-b border-base-300 dark:border-gray-700 cursor-pointer transition-colors hover:bg-base-200 dark:hover:bg-gray-700 ${
                      !notification.read ? 'bg-brand/5' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full ${getBgColor(notification.type)} flex items-center justify-center`}>
                        <Icon name={getIcon(notification.type)} className={`w-5 h-5 ${getTextColor(notification.type)}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className={`font-semibold text-sm ${!notification.read ? 'text-brand' : ''}`}>
                            {notification.title}
                          </h4>
                          {!notification.read && (
                            <span className="flex-shrink-0 w-2 h-2 bg-brand rounded-full"></span>
                          )}
                        </div>
                        <p className="text-xs text-text-secondary dark:text-gray-400 line-clamp-2 mb-1">
                          {notification.message}
                        </p>
                        <p className="text-xs text-text-secondary dark:text-gray-500">
                          {formatTime(notification.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer Actions */}
            {notifications.length > 0 && (
              <div className="p-3 border-t border-base-300 dark:border-gray-700 flex gap-2">
                <button
                  onClick={onMarkAllAsRead}
                  className="flex-1 py-2 text-sm font-medium text-brand hover:bg-brand/10 rounded-lg transition-colors"
                >
                  Đánh dấu đã đọc
                </button>
                <button
                  onClick={onClearAll}
                  className="flex-1 py-2 text-sm font-medium text-danger hover:bg-danger/10 rounded-lg transition-colors"
                >
                  Xóa tất cả
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export type { Notification };

