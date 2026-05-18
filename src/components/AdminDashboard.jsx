import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import * as XLSX from 'xlsx';

export default function AdminDashboard() {
  const { 
    cash, inventory, history, 
    updateCash, updateProductStock, updateProductPrice, deleteProduct, addProductType 
  } = useAppContext();
  
  const [activeTab, setActiveTab] = useState('inventory');
  const [confirmStep, setConfirmStep] = useState(0);
  const [pendingAction, setPendingAction] = useState(null);

  const [editStocks, setEditStocks] = useState({});
  const [editPrices, setEditPrices] = useState({});
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [tempCash, setTempCash] = useState(cash.toString());

  const startAction = (type, data) => {
    setPendingAction({ type, data });
    setConfirmStep(1);
  };

  const cancelAction = () => {
    setConfirmStep(0);
    setPendingAction(null);
  };

  const executeAction = () => {
    if (confirmStep === 1) {
      setConfirmStep(2);
      return;
    }
    const { type, data } = pendingAction;
    if (type === 'UPDATE_PRODUCT') {
      const { id, stock, price } = data;
      if (stock !== undefined) updateProductStock(id, parseInt(stock, 10) || 0);
      if (price !== undefined) updateProductPrice(id, parseFloat(price) || 0);
      const { [id]: _, ...restStocks } = editStocks;
      const { [id]: __, ...restPrices } = editPrices;
      setEditStocks(restStocks);
      setEditPrices(restPrices);
    } 
    else if (type === 'DELETE_PRODUCT') deleteProduct(data.id);
    else if (type === 'ADD_PRODUCT') {
      addProductType(data.name, data.price, data.stock);
      setNewProdName(''); setNewProdPrice(''); setNewProdStock('');
    } 
    else if (type === 'UPDATE_CASH') updateCash(parseFloat(data.amount));

    setConfirmStep(0);
    setPendingAction(null);
    alert('Operación completada.');
  };

  const exportToExcel = () => {
    const wsHistory = XLSX.utils.aoa_to_sheet([
      ["Fecha y Horario", "Operacion", "Detalle", "Monto (Bs)"],
      ...history.map(h => [new Date(h.timestamp).toLocaleString(), h.type, h.description, h.amount || 0])
    ]);
    const wsInv = XLSX.utils.aoa_to_sheet([
      ["Producto", "Precio Unitario (Bs)", "Stock Disponible"],
      ...inventory.map(p => [p.name, p.price, p.stock]),
      [], ["TOTAL DE DINERO EN CAJA", "", cash]
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, wsHistory, "Movimientos");
    XLSX.utils.book_append_sheet(wb, wsInv, "Inventario y Caja");
    XLSX.writeFile(wb, `Reporte_Admin_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`);
  };

  return (
    <div>
      <div className="info-box">
        <strong>ℹ️ Guía - Admin:</strong> 
        Gestione el inventario y flujo de caja. Cada cambio requiere doble confirmación. 
        Exportar reporte genera un archivo .xlsx con hojas separadas.
      </div>
      
      <div className="flex justify-between align-center mb-1" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
        <div className="flex gap-1">
          <button className={activeTab === 'inventory' ? 'btn' : 'btn btn-secondary'} style={{ width: 'auto' }} onClick={() => setActiveTab('inventory')}>Stock</button>
          <button className={activeTab === 'cash' ? 'btn' : 'btn btn-secondary'} style={{ width: 'auto' }} onClick={() => { setActiveTab('cash'); setTempCash(cash.toString()); }}>Caja</button>
          <button className={activeTab === 'history' ? 'btn' : 'btn btn-secondary'} style={{ width: 'auto' }} onClick={() => setActiveTab('history')}>Historial</button>
        </div>
        <button className="btn" style={{ width: 'auto', border: '1px solid #000' }} onClick={exportToExcel}>Reporte Completo</button>
      </div>

      {activeTab === 'inventory' && (
        <>
          <div className="card" style={{ padding: 0 }}>
            <table className="responsive-table">
              <thead><tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Acción</th></tr></thead>
              <tbody>
                {inventory.map(p => (
                  <tr key={p.id}>
                    <td data-label="PRODUCTO">{p.name}</td>
                    <td data-label="PRECIO">
                      <input type="number" step="0.01" className="input-field" style={{ marginBottom: 0, padding: '0.4rem', textAlign: 'right' }} value={editPrices[p.id] !== undefined ? editPrices[p.id] : p.price} onChange={(e) => setEditPrices({ ...editPrices, [p.id]: e.target.value })}/>
                    </td>
                    <td data-label="STOCK">
                      <input type="number" className="input-field" style={{ marginBottom: 0, padding: '0.4rem', textAlign: 'right' }} value={editStocks[p.id] !== undefined ? editStocks[p.id] : p.stock} onChange={(e) => setEditStocks({ ...editStocks, [p.id]: e.target.value })}/>
                    </td>
                    <td data-label="ACCIÓN">
                      <div className="flex gap-1" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn" style={{ padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => startAction('UPDATE_PRODUCT', { id: p.id, stock: editStocks[p.id], price: editPrices[p.id] })}>OK</button>
                        <button className="btn btn-secondary" style={{ padding: '0.4rem', fontSize: '0.8rem' }} onClick={() => startAction('DELETE_PRODUCT', { id: p.id, name: p.name })}>X</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '1rem' }}>Nuevo Producto</h3>
            <div className="flex gap-1">
              <input type="text" placeholder="Nombre" className="input-field" style={{ marginBottom: '0.5rem' }} value={newProdName} onChange={e => setNewProdName(e.target.value)}/>
              <input type="number" placeholder="Precio" className="input-field" style={{ marginBottom: '0.5rem' }} value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)}/>
              <input type="number" placeholder="Stock" className="input-field" style={{ marginBottom: '0.5rem' }} value={newProdStock} onChange={e => setNewProdStock(e.target.value)}/>
              <button className="btn" onClick={() => startAction('ADD_PRODUCT', { name: newProdName, price: newProdPrice, stock: newProdStock })}>Añadir</button>
            </div>
          </div>
        </>
      )}

      {activeTab === 'cash' && (
        <div className="card">
          <p style={{ marginBottom: '1rem' }}>Efectivo: <strong>Bs. {cash.toFixed(2)}</strong></p>
          <input type="number" step="0.5" className="input-field" value={tempCash} onChange={e => setTempCash(e.target.value)}/>
          <button className="btn" onClick={() => startAction('UPDATE_CASH', { amount: tempCash })}>Actualizar Manualmente</button>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="card" style={{ padding: 0 }}>
          <table className="responsive-table">
            <thead><tr><th>Fecha</th><th>Tipo</th><th>Detalle</th><th>Monto</th></tr></thead>
            <tbody>
              {history.map(log => (
                <tr key={log.id}>
                  <td data-label="FECHA">{new Date(log.timestamp).toLocaleDateString()}</td>
                  <td data-label="TIPO">{log.type}</td>
                  <td data-label="DETALLE">{log.description}</td>
                  <td data-label="MONTO">{log.amount ? `Bs. ${log.amount}` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirmStep > 0 && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title text-center">Paso {confirmStep} de 2</h3>
            <p className="text-center" style={{ marginBottom: '1.5rem' }}>
              {confirmStep === 1 
                ? "¿Confirmar cambios?" 
                : "ADVERTENCIA: Esta acción modificará los datos maestros. ¿Continuar?"}
            </p>
            <div className="flex gap-1">
              <button className="btn" onClick={executeAction}>Aceptar</button>
              <button className="btn btn-secondary" onClick={cancelAction}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
