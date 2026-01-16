'use client';

import React from 'react';
import { Plus, Edit, Trash2, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useStore } from '@/store/useStore';
import {
  formatCurrency,
  formatDate,
  getStatusColor,
  generateId,
} from '@/lib/utils';
import type { Invoice, InvoiceStatus, InvoiceItem } from '@/types';

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function InvoicesPage() {
  const [state, setState] = React.useState(useStore.getState());

  React.useEffect(() => {
    const unsub = useStore.subscribe(setState);
    return () => unsub();
  }, []);

  const { invoices, clients, projects, addInvoice, updateInvoice, deleteInvoice } = state;
  // ... existing state ...
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingInvoice, setEditingInvoice] = React.useState<Invoice | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState<InvoiceStatus | 'all'>('all');
  const [items, setItems] = React.useState<InvoiceItem[]>([
    { id: generateId(), description: '', quantity: 1, rate: 0, amount: 0 }
  ]);

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.client?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || invoice.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const calculateItemAmount = (quantity: number, rate: number) => {
    return quantity * rate;
  };

  const calculateTotals = () => {
    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const taxRate = 0; // Can be set from form
    const tax = subtotal * (taxRate / 100);
    const total = subtotal + tax;
    return { subtotal, tax, taxRate, total };
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = calculateItemAmount(
        newItems[index].quantity,
        newItems[index].rate
      );
    }

    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { id: generateId(), description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const totals = calculateTotals();

    const invoiceData: Invoice = {
      id: editingInvoice?.id || generateId(),
      invoiceNumber: formData.get('invoiceNumber') as string,
      clientId: formData.get('clientId') as string,
      projectId: (formData.get('projectId') as string) || undefined,
      status: (formData.get('status') as InvoiceStatus) || 'draft',
      issueDate: new Date(formData.get('issueDate') as string),
      dueDate: new Date(formData.get('dueDate') as string),
      items: items,
      subtotal: totals.subtotal,
      tax: totals.tax,
      taxRate: totals.taxRate,
      total: totals.total,
      notes: formData.get('notes') as string,
      createdAt: editingInvoice?.createdAt || new Date(),
      updatedAt: new Date(),
    };

    if (editingInvoice) {
      updateInvoice(editingInvoice.id, invoiceData);
    } else {
      addInvoice(invoiceData);
    }

    setIsModalOpen(false);
    setEditingInvoice(null);
    setItems([{ id: generateId(), description: '', quantity: 1, rate: 0, amount: 0 }]);
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setItems(invoice.items);
    setIsModalOpen(true);
  };

  const generatePDF = (invoice: Invoice) => {
    const client = clients.find(c => c.id === invoice.clientId);
    const doc = new jsPDF();

    // Header
    doc.setFontSize(20);
    doc.text('INVOICE', 14, 22);

    doc.setFontSize(10);
    doc.text(`Invoice #: ${invoice.invoiceNumber}`, 14, 30);
    doc.text(`Date: ${formatDate(invoice.issueDate)}`, 14, 35);
    doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, 14, 40);

    // Client Details
    doc.text('Bill To:', 14, 50);
    doc.setFontSize(12);
    doc.text(client?.name || 'Unknown Client', 14, 56);
    doc.setFontSize(10);
    if (client?.email) doc.text(client.email, 14, 61);
    if (client?.company) doc.text(client.company, 14, 66);

    // Table
    const tableColumn = ["Description", "Quantity", "Rate", "Amount"];
    const tableRows = invoice.items.map(item => [
      item.description,
      item.quantity,
      formatCurrency(item.rate),
      formatCurrency(item.amount)
    ]);

    autoTable(doc, {
      startY: 75,
      head: [tableColumn],
      body: tableRows,
      foot: [[
        "", "", "Subtotal:", formatCurrency(invoice.subtotal)
      ], [
        "", "", "Tax:", formatCurrency(invoice.tax)
      ], [
        "", "", "Total:", formatCurrency(invoice.total)
      ]],
      theme: 'grid',
      headStyles: { fillColor: [66, 66, 66] }
    });

    // Notes
    if (invoice.notes) {
      const finalY = (doc as any).lastAutoTable.finalY || 150;
      doc.text('Notes:', 14, finalY + 10);
      doc.setFontSize(9);
      doc.text(invoice.notes, 14, finalY + 15);
    }

    doc.save(`invoice-${invoice.invoiceNumber}.pdf`);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      deleteInvoice(id);
    }
  };

  const openModal = () => {
    setEditingInvoice(null);
    setItems([{ id: generateId(), description: '', quantity: 1, rate: 0, amount: 0 }]);
    setIsModalOpen(true);
  };

  // Calculate summary stats
  const stats = {
    total: invoices.reduce((sum, inv) => sum + inv.total, 0),
    paid: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.total, 0),
    unpaid: invoices.filter(inv => inv.status === 'unpaid').reduce((sum, inv) => sum + inv.total, 0),
    overdue: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.total, 0),
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Invoices</h1>
          <p className="text-muted-foreground">
            Manage your invoices and payments
          </p>
        </div>
        <Button onClick={openModal}>
          <Plus className="h-5 w-5 mr-2" />
          New Invoice
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.paid)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Unpaid</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{formatCurrency(stats.unpaid)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(stats.overdue)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search invoices..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'draft', 'unpaid', 'paid', 'overdue'].map((status) => (
            <Button
              key={status}
              variant={filterStatus === status ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus(status as InvoiceStatus | 'all')}
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Invoices List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b">
                <tr className="text-left">
                  <th className="p-4 font-medium">Invoice #</th>
                  <th className="p-4 font-medium">Client</th>
                  <th className="p-4 font-medium">Issue Date</th>
                  <th className="p-4 font-medium">Due Date</th>
                  <th className="p-4 font-medium">Amount</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted-foreground">
                      No invoices found. Create your first invoice!
                    </td>
                  </tr>
                ) : (
                  filteredInvoices.map((invoice) => {
                    const client = clients.find(c => c.id === invoice.clientId);
                    return (
                      <tr key={invoice.id} className="border-b hover:bg-muted/50">
                        <td className="p-4 font-medium">{invoice.invoiceNumber}</td>
                        <td className="p-4">{client?.name || 'Unknown'}</td>
                        <td className="p-4">{formatDate(invoice.issueDate)}</td>
                        <td className="p-4">{formatDate(invoice.dueDate)}</td>
                        <td className="p-4 font-semibold">{formatCurrency(invoice.total)}</td>
                        <td className="p-4">
                          <Badge className={getStatusColor(invoice.status)}>
                            {invoice.status}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Download PDF"
                              onClick={() => generatePDF(invoice)}
                            >
                              <Download className="h-5 w-5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(invoice)}
                            >
                              <Edit className="h-5 w-5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(invoice.id)}
                            >
                              <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 overflow-y-auto">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
            <CardHeader>
              <CardTitle>
                {editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="invoiceNumber">Invoice Number *</Label>
                    <Input
                      id="invoiceNumber"
                      name="invoiceNumber"
                      defaultValue={editingInvoice?.invoiceNumber || `INV-${Date.now()}`}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      name="status"
                      defaultValue={editingInvoice?.status || 'draft'}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="draft">Draft</option>
                      <option value="unpaid">Unpaid</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientId">Client *</Label>
                    <select
                      id="clientId"
                      name="clientId"
                      defaultValue={editingInvoice?.clientId}
                      required
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select client</option>
                      {clients.map((client) => (
                        <option key={client.id} value={client.id}>
                          {client.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="projectId">Project (Optional)</Label>
                    <select
                      id="projectId"
                      name="projectId"
                      defaultValue={editingInvoice?.projectId}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="issueDate">Issue Date *</Label>
                    <Input
                      id="issueDate"
                      name="issueDate"
                      type="date"
                      defaultValue={
                        editingInvoice
                          ? new Date(editingInvoice.issueDate).toISOString().split('T')[0]
                          : new Date().toISOString().split('T')[0]
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Due Date *</Label>
                    <Input
                      id="dueDate"
                      name="dueDate"
                      type="date"
                      defaultValue={
                        editingInvoice
                          ? new Date(editingInvoice.dueDate).toISOString().split('T')[0]
                          : ''
                      }
                      required
                    />
                  </div>
                </div>

                {/* Invoice Items */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Invoice Items</Label>
                    <Button type="button" variant="outline" size="sm" onClick={addItem}>
                      <Plus className="h-5 w-5 mr-1" />
                      Add Item
                    </Button>
                  </div>

                  {items.map((item, index) => (
                    <div key={item.id} className="flex gap-2 items-start">
                      <div className="flex-1">
                        <Input
                          placeholder="Description"
                          value={item.description}
                          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        />
                      </div>
                      <div className="w-24">
                        <Input
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="w-32">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div className="w-32">
                        <Input
                          value={formatCurrency(item.amount)}
                          disabled
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(index)}
                        disabled={items.length === 1}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  ))}
                </div>

                {/* Totals */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span className="font-semibold">{formatCurrency(calculateTotals().subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Tax:</span>
                    <span className="font-semibold">{formatCurrency(calculateTotals().tax)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span>{formatCurrency(calculateTotals().total)}</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <textarea
                    id="notes"
                    name="notes"
                    defaultValue={editingInvoice?.notes}
                    className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                    placeholder="Payment terms, thank you note, etc."
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsModalOpen(false);
                      setEditingInvoice(null);
                      setItems([{ id: generateId(), description: '', quantity: 1, rate: 0, amount: 0 }]);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingInvoice ? 'Update' : 'Create'} Invoice
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
