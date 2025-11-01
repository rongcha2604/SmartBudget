import { useState, useCallback } from 'react';
import { TransactionModalMode, Transaction } from '../types';

export const useModal = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<TransactionModalMode>('add');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>(undefined);

  const openAddModal = useCallback(() => {
    setModalMode('add');
    setEditingTransaction(undefined);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((transaction: Transaction) => {
    setModalMode('edit');
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  return {
    isModalOpen,
    modalMode,
    editingTransaction,
    openAddModal,
    openEditModal,
    closeModal,
  };
};

