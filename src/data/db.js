export const initialData = {
  cash: 150.00,
  inventory: [
    { id: '1', name: 'Pan Marraqueta', price: 0.50, stock: 200 },
    { id: '2', name: 'Pan Sarnita', price: 0.50, stock: 150 },
    { id: '3', name: 'Empanada de Queso', price: 4.00, stock: 50 },
    { id: '4', name: 'Tarta de Chocolate', price: 45.00, stock: 5 },
    { id: '5', name: 'Café (Taza)', price: 5.00, stock: 100 }
  ],
  history: [
    { 
      id: 'h-1', 
      timestamp: new Date().toISOString(), 
      type: 'SYSTEM', 
      description: 'Sistema inicializado', 
      amount: null 
    }
  ]
};

export const users = {
  admin: { username: 'admin', password: '1234', role: 'admin' },
  vendedor: { username: 'vendedor', password: '1234', role: 'seller' }
};
