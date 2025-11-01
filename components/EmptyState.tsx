import React from 'react';
import { Icon, IconName } from './Icon';

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'lightbulb',
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="mb-4 p-4 bg-base-200 dark:bg-gray-700 rounded-full">
        <Icon name={icon} className="w-12 h-12 text-gray-400 dark:text-gray-500" />
      </div>
      
      <h3 className="text-lg font-bold text-text-primary dark:text-white mb-2">
        {title}
      </h3>
      
      {description && (
        <p className="text-sm text-text-secondary dark:text-gray-400 mb-6 max-w-md">
          {description}
        </p>
      )}
      
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-6 py-2 bg-primary dark:bg-secondary text-white font-semibold rounded-lg hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;

