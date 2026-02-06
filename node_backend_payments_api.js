// ====== DATABASE & ADMIN DASHBOARD SETUP =====

// Backend (Node.js) – MongoDB connection and orders collection
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import Stripe from 'stripe';

const app = express();
app.use(cors());
app.use(express.json());

// ===== MongoDB Setup =====
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const orderSchema = new mongoose.Schema({
  items: Array,
  total: Number,
  customer: {
    name: String,
    email: String,
    address: String
  },
  paymentMethod: String,
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

// ===== Place Order Endpoint =====
app.post('/order', async (req, res) => {
  try {
    const newOrder = new Order(req.body);
    await newOrder.save();
    res.status(201).json({ message: 'Order saved successfully', order: newOrder });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ===== Get All Orders (Admin) =====
app.get('/admin/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log('Payment + Order server running on port 5000'));


// ===== React Admin Dashboard Example =====
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetch('https://your-backend.onrender.com/admin/orders')
      .then(res => res.json())
      .then(data => setOrders(data));
  }, []);

  return (
    <div style={{ padding: '2rem', color: '#fff', background: '#0f2027', minHeight: '100vh' }}>
      <h1>Admin Dashboard</h1>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map(order => (
            <tr key={order._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
              <td>{order._id}</td>
              <td>{order.customer.name} ({order.customer.email})</td>
              <td>{order.items.map(i => i.name).join(', ')}</td>
              <td>${order.total.toFixed(2)}</td>
              <td>{order.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
