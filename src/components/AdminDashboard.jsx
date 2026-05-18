import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function AdminDashboard() {
  const { cash, inventory, history, updateCash, updateProductStock, addProductType } = useAppContext();
  
  const [activeTab, setActiveTab] = useState('inventory'); // 'inventory', 'cash', 'history'

  // Edit stock states
  const [editStocks, setEditStocks] = useState({});

  // Add product states
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');

  // Cash states
  const [tempCash, setTempCash] = useState(cash.toString());

  // Handlers
  const handleUpdateStock = (id) => {
    if (editStocks[id] !== undefined) {
      updateProductStock(id, parseInt(editStocks[id], 10) || 0);
      alert('Stock actualizado');
    }
  };

  const handleCashChangeSubmit = (e) => {
    e.preventDefault();
    updateCash(parseFloat(tempCash));
    alert('Flujo de caja actualizado');
  };

  const handleAddProduct = (e) => {
    e.preventDefault();
    addProductType(newProdName, newProdPrice, newProdStock);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('');
    alert('Producto añadido al inventario');
  };

  const renderTabs = () => (
    <div className="flex gap-1 mb-1" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
      <button 
        className={activeTab === 'inventory' ? 'btn' : 'btn btn-secondary'} 
        style={{ width: 'auto' }} 
        onClick={() => setActiveTab('inventory')}
      >
        Inventario
      </button>
      <button 
        className={activeTab === 'cash' ? 'btn' : 'btn btn-secondary'} 
        style={{ width: 'auto' }} 
        onClick={() => {
          setActiveTab('cash');
          setTempCash(cash.toString());
        }}
      >
        Caja Administrador
      </button>
      <button 
        className={activeTab === 'history' ? 'btn' : 'btn btn-secondary'} 
        style={{ width: 'auto' }} 
        onClick={() => setActiveTab('history')}
      >
        Historial
      </button>
    </div>
  );

  return (
    <div>
      <h2 className="card-title">Panel de Administración</h2>
      {renderTabs()}

      {activeTab === 'inventory' && (
        <>
          <div className="card" style={{ padding: 0 }}>
            <table className="responsive-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Stock Actual</th>
                  <th>Editar Stock</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(p => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>Bs. {p.price.toFixed(2)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <input 
                        type="number"
                        className="input-field"
                        style={{ marginBottom: 0, padding: '0.4rem' }}
                        value={editStocks[p.id] !== undefined ? editStocks[p.id] : p.stock}
                        onChange={(e) => setEditStocks({ ...editStocks, [p.id]: e.target.value })}
                      />
                    </td>
                    <td>
                      <button className="btn" style={{ padding: '0.4rem 0.8rem', width: 'auto' }} onClick={() => handleUpdateStock(p.id)}>
                        Guardar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card mt-1">
            <h3 className="card-title" style={{ fontSize: '1.1rem' }}>Añadir Nuevo Producto</h3>
            <form onSubmit={handleAddProduct} className="flex gap-1 align-center" style={{ flexWrap: 'wrap' }}>
              <input 
                type="text" 
                placeholder="Nombre del Producto" 
                className="input-field mb-1" 
                style={{ flex: '1 1 200px' }}
                value={newProdName}
                onChange={e => setNewProdName(e.target.value)}
                required 
              />
              <input 
                type="number" 
                placeholder="Precio (Bs)" 
                className="input-field mb-1" 
                step="0.10"
                style={{ flex: '1 1 100px' }}
                value={newProdPrice}
                onChange={e => setNewProdPrice(e.target.value)}
                required 
              />
              <input 
                type="number" 
                placeholder="Stock Inicial" 
                className="input-field mb-1" 
                style={{ flex: '1 1 100px' }}
                value={newProdStock}
                onChange={e => setNewProdStock(e.target.value)}
                required 
              />
              <button type="submit" className="btn mb-1" style={{ flex: '1 1 120px' }}>Crear</button>
            </form>
          </div>
        </>
      )}

      {activeTab === 'cash' && (
        <div className="card">
          <p style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            Flujo de Caja Actual: <strong>Bs. {cash.toFixed(2)}</strong>
          </p>
          <form onSubmit={handleCashChangeSubmit}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Modificar Caja Manualmente:</label>
            <input 
              type="number" 
              step="0.01" 
              className="input-field" 
              value={tempCash} 
              onChange={e => setTempCash(e.target.value)} 
              required
            />
            <button type="submit" className="btn text-center" style={{ width: 'auto' }}>Guardar Cambios de Caja</button>
          </form>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="card" style={{ padding: 0 }}>
          <table className="responsive-table">
            <thead>
              <tr>
                <th>Fecha y Hora</th>
                <th>Tipo</th>
                <th>Descripción</th>
                <th>Monto</th>
              </tr>
            </thead>
            <tbody>
              {history.map(log => {
                const isSale = log.type === 'SALE';
                return (
                  <tr key={log.id}>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td>
                      <span style={{ 
                        background: isSale ? 'var(--success)' : 'var(--border)', 
                        color: isSale ? 'white' : 'var(--text)', 
                        padding: '0.2rem 0.5rem', 
                        borderRadius: '4px',
                        fontSize: '0.85rem'
                      }}>
                        {log.type}
                      </span>
                    </td>
                    <td>{log.description}</td>
                    <td>{log.amount !== null ? `Bs. ${log.amount.toFixed(2)}` : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
