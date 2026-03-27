import { useState } from 'react'
import { sampleInvoices, samplePayments, sampleClaims, samplePaymentPlans, sampleServiceItems } from '../data/sampleData'
import type { Invoice, Payment, InsuranceClaim, PaymentPlan } from '../types'

// Extend with local state so actions actually work
export function useFinance() {
  const [invoices, setInvoices] = useState<Invoice[]>(sampleInvoices)
  const [payments, setPayments] = useState<Payment[]>(samplePayments)
  const [claims, setClaims] = useState<InsuranceClaim[]>(sampleClaims)
  const [plans, setPlans] = useState<PaymentPlan[]>(samplePaymentPlans)

  const addInvoice = (inv: Omit<Invoice, 'id' | 'created_at' | 'updated_at'>) => {
    const newInv: Invoice = { ...inv, id: 'inv' + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    setInvoices(p => [newInv, ...p])
    return newInv
  }

  const recordPayment = (pay: Omit<Payment, 'id' | 'created_at'>) => {
    const newPay: Payment = { ...pay, id: 'pay' + Date.now(), created_at: new Date().toISOString() }
    setPayments(p => [newPay, ...p])
    // Update invoice paid amount
    setInvoices(prev => prev.map(inv => {
      if (inv.id !== pay.invoice_id) return inv
      const paid = inv.paid_amount + pay.amount
      const balance = inv.total_amount - paid
      return { ...inv, paid_amount: paid, balance, status: balance <= 0 ? 'Paid' : 'Partial' }
    }))
    return newPay
  }

  const addClaim = (claim: Omit<InsuranceClaim, 'id' | 'created_at' | 'updated_at'>) => {
    const newClaim: InsuranceClaim = { ...claim, id: 'cl' + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    setClaims(p => [newClaim, ...p])
    return newClaim
  }

  const updateClaimStatus = (id: string, status: InsuranceClaim['status'], approved_amount?: number) => {
    setClaims(prev => prev.map(c => c.id === id ? { ...c, status, approved_amount: approved_amount ?? c.approved_amount, approved_date: status === 'Approved' ? new Date().toISOString().split('T')[0] : c.approved_date, paid_date: status === 'Paid' ? new Date().toISOString().split('T')[0] : c.paid_date } : c))
  }

  const addPlan = (plan: Omit<PaymentPlan, 'id' | 'created_at' | 'updated_at'>) => {
    const newPlan: PaymentPlan = { ...plan, id: 'pp' + Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }
    setPlans(p => [newPlan, ...p])
    return newPlan
  }

  const markInstalment = (planId: string, instId: string) => {
    setPlans(prev => prev.map(p => {
      if (p.id !== planId) return p
      const updated = p.installments.map(i => i.id === instId ? { ...i, status: 'Paid' as const, paid_date: new Date().toISOString().split('T')[0], paid_amount: i.amount } : i)
      const allPaid = updated.every(i => i.status === 'Paid')
      return { ...p, installments: updated, status: allPaid ? 'Completed' as const : p.status }
    }))
  }

  // Summary stats
  const totalRevenue = payments.reduce((s, p) => s + p.amount, 0)
  const totalOutstanding = invoices.filter(i => i.balance > 0).reduce((s, i) => s + i.balance, 0)
  const overdueInvoices = invoices.filter(i => i.status === 'Overdue')
  const pendingClaims = claims.filter(c => c.status === 'Submitted' || c.status === 'Under Review')
  const pendingClaimsAmount = pendingClaims.reduce((s, c) => s + c.claim_amount, 0)

  return {
    invoices, payments, claims, plans, services: sampleServiceItems,
    addInvoice, recordPayment, addClaim, updateClaimStatus, addPlan, markInstalment,
    totalRevenue, totalOutstanding, overdueInvoices, pendingClaims, pendingClaimsAmount,
  }
}
