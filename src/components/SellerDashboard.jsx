import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import * as XLSX from 'xlsx';

export default function SellerDashboard() {
  const { cash, inventory, history, processSale } = useAppContext();
  
  const [order, setOrder] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);

  const orderItems = inventory.filter(p => order[p.id] > 0).map(p => {
    const qty = order[p.id];
    return { id: p.id, name: p.name, qty, price: p.price, subtotal: p.price * qty };
  });

  const totalProducts = orderItems.reduce((acc, curr) => acc + curr.qty, 0);
  const totalAmount = orderItems.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleQtyChange = (id, stock, val) => {
    let qty = parseInt(val, 10);
    if (isNaN(qty) || qty < 0) qty = 0;
    if (qty > stock) qty = stock;
    setOrder(prev => ({ ...prev, [id]: qty }));
  };

  const confirmSale = () => {
    processSale(orderItems);
    setOrder({});
    setShowConfirm(false);
    alert("Venta registrada con éxito.");
  };

  const exportSellerReport = () => {
    const salesToday = history.filter(h => h.type === 'VENTA');
    let wsData = [["Fecha/Hora", "Descripcion", "Monto Total (Bs)"]];
    salesToday.forEach(s => wsData.push([new Date(s.timestamp).toLocaleString(), s.description, s.amount]));
    wsData.push([], ["TOTAL VENDIDO HOY", "", salesToday.reduce((acc, curr) => acc + (curr.amount || 0), 0)]);

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    XLSX.utils.book_append_sheet(wb, ws, "Ventas de Hoy");
    XLSX.writeFile(wb, `Reporte_Ventas_${new Date().toLocaleDateString().replace(/\//g, '-')}.xlsx`);
  };

  return (
    <div>
      <div className="info-box">
        <strong>ℹ️ Guía - Vendedor:</strong> 
        Registre las cantidades en la columna "CANT." y use el botón vender. Abajo puede ver el flujo de caja actual.
      </div>

      <div className="flex justify-between align-center mb-1">
        <h2 className="card-title" style={{ border: 'none', margin: 0 }}>Ventas</h2>
        <button className="btn" style={{ width: 'auto' }} onClick={exportSellerReport}>⬇ Reporte .xlsx</button>
      </div>

      <div className="card" style={{ padding: '0' }}>
        <table className="responsive-table">
          <thead>
            <tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Cant.</th></tr>
          </thead>
          <tbody>
            {inventory.map(product => (
              <tr key={product.id}>
                <td data-label="PRODUCTO">{product.name}</td>
                <td data-label="PRECIO">Bs. {product.price.toFixed(2)}</td>
                <td data-label="STOCK">{product.stock}</td>
                <td data-label="CANT.">
                  <input type="number" min="0" className="input-field" style={{ marginBottom: 0, padding: '0.4rem', textAlign: 'right' }} 
                    value={order[product.id] || ''} onChange={(e) => handleQtyChange(product.id, product.stock, e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Total Orden</div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Bs. {totalAmount.toFixed(2)}</div>
        </div>
        <button className="btn" style={{ width: 'auto' }} onClick={() => totalProducts > 0 && setShowConfirm(true)}>Registrar Venta</button>
      </div>

      <div className="card" style={{ borderStyle: 'dashed' }}>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>Estado de Caja (Informativo)</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Bs. {cash.toFixed(2)}</div>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title text-center">Confirmar Venta</h3>
            <div style={{ background: '#f9f9f9', padding: '1rem', marginBottom: '1rem', border: '1px solid #ddd' }}>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {orderItems.map(item => (
                  <li key={item.id} style={{ borderBottom: '1px solid #eee', padding: '4px 0', fontSize: '0.9rem' }}>
                    {item.qty}x {item.name} = Bs. {item.subtotal.toFixed(2)}
                  </li>
                ))}
              </ul>
              <p className="text-center" style={{ marginTop: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }}>
                TOTAL: Bs. {totalAmount.toFixed(2)}
              </p>
            </div>
            <div className="flex gap-1">
              <button className="btn" onClick={confirmSale}>SÍ, ACEPTAR</button>
              <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
