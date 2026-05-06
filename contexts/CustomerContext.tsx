
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Customer, FollowUpRecord, Deal, DealStage } from '../types';
import { MOCK_CUSTOMERS, MOCK_DEALS } from '../constants';

interface CustomerContextType {
  customers: Customer[];
  deals: Deal[];
  addCustomer: (customer: Omit<Customer, 'id' | 'lastContact' | 'followUpHistory'>) => void;
  addCustomers: (customers: Omit<Customer, 'id' | 'lastContact' | 'followUpHistory'>[]) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addFollowUpRecord: (customerId: string, record: Omit<FollowUpRecord, 'id'>) => void;
  addDeal: (deal: Omit<Deal, 'id'>) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export const CustomerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customers, setCustomers] = useState<Customer[]>(MOCK_CUSTOMERS);
  const [deals, setDeals] = useState<Deal[]>(MOCK_DEALS);

  const addCustomer = (customerData: Omit<Customer, 'id' | 'lastContact' | 'followUpHistory'>) => {
    setCustomers(prev => {
      const maxId = prev.reduce((max, c) => Math.max(max, parseInt(c.id) || 0), 0);
      const newCustomer: Customer = {
        ...customerData,
        id: (maxId + 1).toString(),
        lastContact: new Date().toISOString().split('T')[0],
        followUpHistory: []
      };
      return [newCustomer, ...prev];
    });
  };

  const addCustomers = (customersData: Omit<Customer, 'id' | 'lastContact' | 'followUpHistory'>[]) => {
    console.log("Batch adding customers:", customersData);
    setCustomers(prev => {
      let maxId = 0;
      prev.forEach(c => {
        const idNum = parseInt(c.id);
        if (!isNaN(idNum) && idNum > maxId) {
          maxId = idNum;
        }
      });
      
      const newCustomers: Customer[] = customersData.map(data => {
        maxId++;
        return {
          ...data,
          id: maxId.toString(),
          lastContact: new Date().toISOString().split('T')[0],
          followUpHistory: []
        };
      });
      console.log("New customers generated:", newCustomers);
      const updated = [...newCustomers, ...prev];
      console.log("Updated customer list length:", updated.length);
      return updated;
    });
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const addFollowUpRecord = (customerId: string, recordData: Omit<FollowUpRecord, 'id'>) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === customerId) {
        const newRecord: FollowUpRecord = {
          ...recordData,
          id: ((c.followUpHistory?.length || 0) + 1).toString()
        };
        return {
          ...c,
          lastContact: recordData.date,
          followUpHistory: [newRecord, ...(c.followUpHistory || [])]
        };
      }
      return c;
    }));
  };

  const addDeal = (dealData: Omit<Deal, 'id'>) => {
    setDeals(prev => {
      const maxId = prev.reduce((max, d) => {
        const idNum = parseInt(d.id.replace('d', ''));
        return isNaN(idNum) ? max : Math.max(max, idNum);
      }, 0);
      const newDeal: Deal = {
        ...dealData,
        id: `d${maxId + 1}`
      };
      return [newDeal, ...prev];
    });
  };

  return (
    <CustomerContext.Provider value={{ customers, deals, addCustomer, addCustomers, updateCustomer, addFollowUpRecord, addDeal }}>
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomers = () => {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error('useCustomers must be used within a CustomerProvider');
  }
  return context;
};
