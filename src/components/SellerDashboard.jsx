import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function SellerDashboard() {
  const { inventory, processSale } = useAppContext();
  
  // orderState: { [productId]: quantityToSell }
  const [order, setOrder] = useState({});
  const [showConfirm, setShowConfirm] = useState(false);

  // Compute sale summary
  const orderItems = inventory.filter(p => order[p.id] > 0).map(p => {
    const qty = order[p.id];
    return {
      id: p.id,
      name: p.name,
      qty,
      price: p.price,
      subtotal: p.price * qty
    };
  });

  const totalProducts = orderItems.reduce((acc, curr) => acc + curr.qty, 0);
  const totalAmount = orderItems.reduce((acc, curr) => acc + curr.subtotal, 0);

  const handleQtyChange = (id, stock, val) => {
    let qty = parseInt(val, 10);
    if (isNaN(qty) || qty < 0) qty = 0;
    if (qty > stock) qty = stock;

    setOrder(prev => ({
      ...prev,
      [id]: qty
    }));
  };

  const handleAttemptSale = () => {
    if (totalProducts === 0) {
      alert("Debes seleccionar al menos un producto.");
      return;
    }
    setShowConfirm(true);
  };

  const confirmSale = () => {
    processSale(orderItems);
    setOrder({});
    setShowConfirm(false);
    alert("Venta registrada con éxito");
  };

  return (
    <div>
      <h2 className="card-title">Realizar Venta</h2>

      <div className="card" style={{ padding: '0' }}>
        <table className="responsive-table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>En Stock</th>
              <th style={{ width: '120px' }}>Cant. a Vender</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(product => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>Bs. {product.price.toFixed(2)}</td>
                <td>{product.stock}</td>
                <td>
                  <input 
                    type="number" 
                    min="0" 
                    max={product.stock}
                    className="input-field"
                    style={{ marginBottom: 0, padding: '0.4rem' }}
                    value={order[product.id] || ''}
                    onChange={(e) => handleQtyChange(product.id, product.stock, e.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between align-center mt-1" style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
          Total Venta: Bs. {totalAmount.toFixed(2)}
        </div>
        <div>
          <button className="btn" onClick={handleAttemptSale} style={{ width: 'auto' }}>
            Vender
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title text-center text-error">Confirmar Venta</h3>
            <p className="text-center" style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
              <strong>SE VENDERÁN {totalProducts} PRODUCTOS A {totalAmount.toFixed(2)} BOLIVIANOS.</strong>
            </p>
            <p className="text-center mb-1">
              ¿ACEPTAR?
            </p>
            <div className="flex gap-1">
              <button className="btn" style={{ background: 'var(--success)' }} onClick={confirmSale}>
                SÍ, ACEPTAR
              </button>
              <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
