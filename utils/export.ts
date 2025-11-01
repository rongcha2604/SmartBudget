import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Transaction, TransactionType } from '../types';

/**
 * Export transactions to Excel
 */
export const exportToExcel = (transactions: Transaction[], filename?: string) => {
  const data = transactions.map(t => ({
    'Ngày': t.date,
    'Loại': t.type === TransactionType.INCOME ? 'Thu nhập' : 'Chi tiêu',
    'Danh mục': t.category,
    'Số tiền': Number(t.amount),
    'Ghi chú': t.note || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Transactions');

  // Auto-width columns
  const maxWidth = data.reduce((w, r) => Math.max(w, r['Danh mục'].length), 10);
  worksheet['!cols'] = [
    { wch: 12 }, // Ngày
    { wch: 10 }, // Loại
    { wch: maxWidth }, // Danh mục
    { wch: 15 }, // Số tiền
    { wch: 30 }, // Ghi chú
  ];

  XLSX.writeFile(workbook, filename || `SoThuChi_${new Date().toISOString().split('T')[0]}.xlsx`);
};

/**
 * Export monthly report to PDF
 */
export const exportToPDF = (
  transactions: Transaction[],
  totals: { income: number; expense: number; balance: number },
  month: string
) => {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('BÁO CÁO THU CHI', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Tháng: ${month}`, 105, 30, { align: 'center' });

  // Summary
  doc.setFontSize(14);
  doc.text('TỔNG KẾT:', 14, 45);
  
  doc.setFontSize(11);
  doc.text(`Tổng thu nhập: ${totals.income.toLocaleString('vi-VN')} VND`, 14, 55);
  doc.text(`Tổng chi tiêu: ${totals.expense.toLocaleString('vi-VN')} VND`, 14, 62);
  doc.text(`Số dư: ${totals.balance.toLocaleString('vi-VN')} VND`, 14, 69);

  // Transactions table
  const tableData = transactions.map(t => [
    t.date,
    t.type === TransactionType.INCOME ? 'Thu' : 'Chi',
    t.category,
    Number(t.amount).toLocaleString('vi-VN'),
    t.note || '',
  ]);

  autoTable(doc, {
    startY: 80,
    head: [['Ngày', 'Loại', 'Danh mục', 'Số tiền (VND)', 'Ghi chú']],
    body: tableData,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [139, 92, 246] },
  });

  doc.save(`BaoCao_${month}.pdf`);
};

/**
 * Print transactions
 */
export const printTransactions = (transactions: Transaction[]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>In Giao Dịch</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #8B5CF6; color: white; }
        .income { color: #22C55E; }
        .expense { color: #EF4444; }
      </style>
    </head>
    <body>
      <h1>LỊCH SỬ GIAO DỊCH</h1>
      <table>
        <thead>
          <tr>
            <th>Ngày</th>
            <th>Loại</th>
            <th>Danh mục</th>
            <th>Số tiền</th>
            <th>Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${transactions.map(t => `
            <tr>
              <td>${t.date}</td>
              <td class="${t.type === TransactionType.INCOME ? 'income' : 'expense'}">
                ${t.type === TransactionType.INCOME ? 'Thu nhập' : 'Chi tiêu'}
              </td>
              <td>${t.category}</td>
              <td>${Number(t.amount).toLocaleString('vi-VN')} VND</td>
              <td>${t.note || ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      <script>
        window.onload = () => {
          window.print();
          window.onafterprint = () => window.close();
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
};

