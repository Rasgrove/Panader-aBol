import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialData, users } from '../data/db';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [cash, setCash] = useState(initialData.cash);
  const [inventory, setInventory] = useState(initialData.inventory);
  const [history, setHistory] = useState(initialData.history);
  const [user, setUser] = useState(null);

  // Helper to add history
  const addHistoryLog = (type, description, amount = null) => {
    const newLog = {
      id: 'h-' + Date.now(),
      timestamp: new Date().toISOString(),
      type,
      description,
      amount
    };
    setHistory(prev => [newLog, ...prev]);
  };

  // Auth functions
  const login = (username, password) => {
    const authUser = users[username];
    if (authUser && authUser.password === password) {
      setUser(authUser);
      addHistoryLog('LOGIN', `Usuario ${username} inició sesión`);
      return true;
    }
    return false;
  };

  const logout = () => {
    if (user) {
      addHistoryLog('LOGOUT', `Usuario ${user.username} cerró sesión`);
    }
    setUser(null);
  };

  // Seller functions
  const processSale = (items) => {
    // items es un array de { id, qty, subtotal }
    let totalSale = 0;
    const newInventory = [...inventory];
    
    let descriptionStr = 'Venta de: ';

    items.forEach(item => {
      const productIndex = newInventory.findIndex(p => p.id === item.id);
      if (productIndex !== -1) {
        newInventory[productIndex].stock -= item.qty;
        totalSale += item.subtotal;
        descriptionStr += `${item.qty}x ${newInventory[productIndex].name}, `;
      }
    });

    setInventory(newInventory);
    setCash(prev => prev + totalSale);
    addHistoryLog('SALE', descriptionStr.slice(0, -2) + ` por vendedor`, totalSale);
  };

  // Admin functions
  const updateCash = (newTotal) => {
    setCash(newTotal);
    addHistoryLog('ADMIN_EDIT', 'Caja modificada manualmente por Admin', newTotal);
  };

  const updateProductStock = (id, newStock) => {
    const product = inventory.find(p => p.id === id);
    if (!product) return;
    
    setInventory(inventory.map(p => p.id === id ? { ...p, stock: newStock } : p));
    addHistoryLog('ADMIN_EDIT', `Inventario modificado para ${product.name} a ${newStock}`);
  };

  const addProductType = (name, price, stock) => {
    const newProduct = {
      id: Date.now().toString(),
      name,
      price: parseFloat(price),
      stock: parseInt(stock, 10)
    };
    setInventory([...inventory, newProduct]);
    addHistoryLog('ADMIN_EDIT', `Nuevo producto creado: ${name}`);
  };

  return (
    <AppContext.Provider value={{
      cash, inventory, history, user,
      login, logout, processSale,
      updateCash, updateProductStock, addProductType
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
