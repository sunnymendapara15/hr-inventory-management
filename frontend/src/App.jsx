import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000';

function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    quantity: 1,
    category: '',
    location: '',
    notes: ''
  });

  useEffect(() => {
    fetchInventory();
  }, []);

  const totalStock = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const fetchInventory = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory`);
      if (!response.ok) {
        throw new Error('Unable to load inventory.');
      }
      const data = await response.json();
      setItems(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'quantity' ? Number(value) : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/inventory`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: form.name,
          category: form.category,
          location: form.location,
          notes: form.notes,
          quantity: Number(form.quantity)
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        const validation = payload?.errors || payload?.title || 'Failed to save item.';
        throw new Error(Array.isArray(validation) ? validation.join(', ') : validation);
      }

      const created = await response.json();
      setItems((prev) => [created, ...prev]);
      setForm({ name: '', quantity: 1, category: '', location: '', notes: '' });
      setMessage('Inventory item added successfully.');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Unable to add item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">IT Company · HR only</p>
          <h1>Inventory Management</h1>
          <p className="subhead">Track equipment and supplies without logins. Add, view, and keep HR inventory quantities in sync.</p>
        </div>
        <div className="status-card">
          <p>Total entries</p>
          <strong>{items.length}</strong>
          <span>Stock on hand: {totalStock}</span>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      <section className="panel">
        <h2>Add inventory</h2>
        <form className="inventory-form" onSubmit={handleSubmit}>
          <label>
            Item name
            <input
              name="name"
              type="text"
              value={form.name}
              placeholder="e.g., MacBook Pro 16\""
              onChange={handleChange}
              required
              disabled={saving}
            />
          </label>

          <div className="row">
            <label>
              Quantity
              <input
                name="quantity"
                type="number"
                min="1"
                value={form.quantity}
                onChange={handleChange}
                required
                disabled={saving}
              />
            </label>

            <label>
              Category
              <input
                name="category"
                type="text"
                value={form.category}
                placeholder="Laptop, peripherals, etc."
                onChange={handleChange}
                disabled={saving}
              />
            </label>
          </div>

          <div className="row">
            <label>
              Location
              <input
                name="location"
                type="text"
                value={form.location}
                placeholder="HQ, Remote, Office 2"
                onChange={handleChange}
                disabled={saving}
              />
            </label>

            <label>
              Notes
              <input
                name="notes"
                type="text"
                value={form.notes}
                placeholder="Add any context for HR"
                onChange={handleChange}
                disabled={saving}
              />
            </label>
          </div>

          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Add to inventory'}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>Current inventory</h2>
          <button type="button" onClick={fetchInventory} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="mini">Loading...</p>
        ) : items.length === 0 ? (
          <p className="mini">No inventory has been logged yet.</p>
        ) : (
          <div className="list-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Notes</th>
                  <th>Qty</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{item.location}</td>
                    <td>{item.notes || '—'}</td>
                    <td>{item.quantity}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
