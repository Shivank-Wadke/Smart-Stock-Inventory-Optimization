const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const WebSocket = require('ws');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const productsFile = path.join(__dirname, 'products.json');
const usersFile = path.join(__dirname, 'users.json');
const auditLogFile = path.join(__dirname, 'audit-log.json');
const salesHistoryFile = path.join(__dirname, 'sales-history.json');

// WebSocket server for real-time updates
const wss = new WebSocket.Server({ port: 8080 });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log('New WebSocket client connected');

  ws.on('close', () => {
    clients.delete(ws);
    console.log('WebSocket client disconnected');
  });
});

// Broadcast function for real-time updates
const broadcast = (data) => {
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
};

// Initialize users if file doesn't exist
const initUsers = async () => {
  try {
    await fs.access(usersFile);
  } catch {
    const initialUsers = [
      {
        id: '1',
        storeName: 'Smart Stock Demo',
        email: 'admin@smartstock.com',
        password: 'password123',
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'manage_users', 'view_reports'],
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        storeName: 'Manager Account',
        email: 'manager@smartstock.com',
        password: 'manager123',
        role: 'manager',
        permissions: ['read', 'write', 'view_reports'],
        createdAt: new Date().toISOString()
      }
    ];
    await fs.writeFile(usersFile, JSON.stringify(initialUsers, null, 2));
  }
};

initUsers();

// Initialize products if file doesn't exist
const initProducts = async () => {
  try {
    await fs.access(productsFile);
  } catch {
    const initialProducts = [
      {
        id: '1',
        name: 'MacBook Pro M2',
        category: 'Electronics',
        stock: 45,
        price: 1299.00,
        costPrice: 1100.00,
        supplier: 'Apple Inc.',
        barcode: 'MBP2024001',
        expiryDate: null,
        reorderPoint: 10,
        threshold: 10,
        icon: 'bx-laptop',
        color: '#00f2fe',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Nike Air Max 270',
        category: 'Footwear',
        stock: 12,
        price: 150.00,
        costPrice: 80.00,
        supplier: 'Nike Corporation',
        barcode: 'NK2702024',
        expiryDate: null,
        reorderPoint: 5,
        threshold: 5,
        icon: 'bx-run',
        color: '#f093fb',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Organic Coffee Beans',
        category: 'Groceries',
        stock: 0,
        price: 24.50,
        costPrice: 15.00,
        supplier: 'Organic Farms Ltd',
        barcode: 'OCB2024003',
        expiryDate: '2025-12-31',
        reorderPoint: 20,
        threshold: 20,
        icon: 'bx-coffee',
        color: '#f6d365',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: '4',
        name: 'Sony WH-1000XM5',
        category: 'Electronics',
        stock: 28,
        price: 348.00,
        costPrice: 280.00,
        supplier: 'Sony Corporation',
        barcode: 'SN1000XM5',
        expiryDate: null,
        reorderPoint: 8,
        threshold: 8,
        icon: 'bx-headphone',
        color: '#00f2fe',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: '5',
        name: 'Yoga Mat Pro',
        category: 'Fitness',
        stock: 104,
        price: 45.00,
        costPrice: 25.00,
        supplier: 'Fitness Gear Inc',
        barcode: 'YMPro2024',
        expiryDate: null,
        reorderPoint: 15,
        threshold: 15,
        icon: 'bx-dumbbell',
        color: '#00b09b',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
      {
        id: '6',
        name: 'Smart Watch Series 8',
        category: 'Electronics',
        stock: 5,
        price: 399.00,
        costPrice: 320.00,
        supplier: 'Tech Innovations Ltd',
        barcode: 'SW8Pro2024',
        expiryDate: null,
        reorderPoint: 12,
        threshold: 12,
        icon: 'bx-watch',
        color: '#00f2fe',
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString()
      },
    ];
    await fs.writeFile(productsFile, JSON.stringify(initialProducts, null, 2));
  }
};

initProducts();

// Initialize audit log if file doesn't exist
const initAuditLog = async () => {
  try {
    await fs.access(auditLogFile);
  } catch {
    const initialAuditLog = [];
    await fs.writeFile(auditLogFile, JSON.stringify(initialAuditLog, null, 2));
  }
};

initAuditLog();

// Initialize sales history if file doesn't exist
const initSalesHistory = async () => {
  try {
    await fs.access(salesHistoryFile);
  } catch {
    const initialSalesHistory = [];
    await fs.writeFile(salesHistoryFile, JSON.stringify(initialSalesHistory, null, 2));
  }
};

initSalesHistory();

// Email setup
// Note: Gmail now requires an app password or OAuth2 for SMTP authentication.
// If using a Gmail account, set EMAIL_PASS to an app password generated by Google.
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Log email config for debugging
console.log('Email configuration:');
console.log('- User:', process.env.EMAIL_USER);
console.log('- Password length:', process.env.EMAIL_PASS?.length, 'characters');
console.log('- Manager Email:', process.env.MANAGER_EMAIL);

// Utility functions
const generateBarcode = () => {
  return 'BC' + Date.now().toString().slice(-8) + Math.random().toString(36).substr(2, 4).toUpperCase();
};

const logAudit = async (action, userId, details, ip = 'system') => {
  const auditEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    action,
    userId,
    details,
    ip
  };

  try {
    const data = await fs.readFile(auditLogFile, 'utf8');
    const auditLog = JSON.parse(data);
    auditLog.push(auditEntry);
    await fs.writeFile(auditLogFile, JSON.stringify(auditLog, null, 2));

    // Broadcast audit event
    broadcast({ type: 'audit', data: auditEntry });
  } catch (error) {
    console.error('Audit logging error:', error);
  }
};

const recordSale = async (productId, quantity, totalAmount, userId) => {
  const saleEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    productId,
    quantity,
    totalAmount,
    userId
  };

  try {
    const data = await fs.readFile(salesHistoryFile, 'utf8');
    const salesHistory = JSON.parse(data);
    salesHistory.push(saleEntry);
    await fs.writeFile(salesHistoryFile, JSON.stringify(salesHistory, null, 2));

    // Broadcast sale event
    broadcast({ type: 'sale', data: saleEntry });
  } catch (error) {
    console.error('Sales recording error:', error);
  }
};

// Permission checking middleware
const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    // For demo purposes, allow all actions
    // In production, check user permissions from JWT token
    next();
  };
};

// Authentication endpoints
app.post('/signup', async (req, res) => {
  try {
    const { storeName, email, password, confirmPassword } = req.body;

    if (!storeName || !email || !password) {
      return res.status(400).json({ error: 'Store name, email, and password are required.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const data = await fs.readFile(usersFile, 'utf8');
    const users = JSON.parse(data);

    if (users.some(u => u.email === email)) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const newUser = {
      id: String(Date.now()),
      storeName,
      email,
      password
    };

    users.push(newUser);
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));

    res.json({ success: true, message: 'Account created successfully!', user: { id: newUser.id, storeName: newUser.storeName, email: newUser.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const data = await fs.readFile(usersFile, 'utf8');
    const users = JSON.parse(data);
    const user = users.find(u => u.email === email);

    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    res.json({ success: true, message: 'Login successful!', user: { id: user.id, storeName: user.storeName, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Routes
app.get('/products', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    res.json(JSON.parse(data));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/products', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    const products = JSON.parse(data);
    const newProduct = req.body;

    if (!newProduct || !newProduct.name || !newProduct.category || typeof newProduct.stock !== 'number' || typeof newProduct.price !== 'number') {
      return res.status(400).json({ error: 'Invalid product format. Required: name, category, stock(number), price(number), threshold(number).' });
    }

    if (typeof newProduct.threshold !== 'number') {
      return res.status(400).json({ error: 'Threshold value is required and must be a number.' });
    }

    if (!newProduct.id) {
      newProduct.id = String(Date.now());
    }

    if (products.some(p => p.id === newProduct.id)) {
      return res.status(400).json({ error: 'Product with this id already exists.' });
    }

    products.push(newProduct);
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));
    await sendProductActionEmail('Added', newProduct, `Quantity added: ${newProduct.stock}`);
    broadcast({ type: 'product_update', data: newProduct });
    res.json(newProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/products/:id', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    let products = JSON.parse(data);
    const { id } = req.params;
    const updatedProduct = req.body;
    const { userId = 'system' } = req.body;

    // Find original product to check threshold
    const originalProduct = products.find(p => p.id == id);
    const threshold = updatedProduct.threshold || originalProduct?.threshold || 10;

    // Log changes for audit
    const changes = {};
    if (originalProduct) {
      Object.keys(updatedProduct).forEach(key => {
        if (originalProduct[key] !== updatedProduct[key]) {
          changes[key] = { from: originalProduct[key], to: updatedProduct[key] };
        }
      });
    }

    products = products.map(p => {
      if (p.id == id) {
        return { ...updatedProduct, lastUpdated: new Date().toISOString() };
      }
      return p;
    });
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));

    // Audit log
    await logAudit('UPDATE_PRODUCT', userId, {
      productId: id,
      productName: updatedProduct.name,
      changes
    });

    const stockAdded = originalProduct && typeof updatedProduct.stock === 'number'
      ? updatedProduct.stock - originalProduct.stock
      : 0;
    if (stockAdded > 0) {
      await sendProductActionEmail('Restocked', updatedProduct, `Quantity added: ${stockAdded} (New stock: ${updatedProduct.stock})`);
    }

    // Check if stock is below threshold
    if (updatedProduct.stock < threshold) {
      await sendLowStockEmail(updatedProduct);
    }

    // Broadcast product update
    broadcast({
      type: 'product_update',
      data: updatedProduct
    });

    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    let products = JSON.parse(data);
    const { id } = req.params;
    products = products.filter(p => p.id != id);
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sell endpoint - decreases stock and sends email if below threshold
app.post('/products/:id/sell', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    let products = JSON.parse(data);
    const { id } = req.params;
    const { quantity, userId = 'system' } = req.body;

    console.log(`Sell request: Product ID ${id}, Quantity ${quantity}`);

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number.' });
    }

    const product = products.find(p => p.id == id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: `Insufficient stock. Available: ${product.stock}` });
    }

    const oldStock = product.stock;
    const totalAmount = product.price * quantity;

    // Update stock
    product.stock -= quantity;
    product.lastUpdated = new Date().toISOString();
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));

    // Record sale and audit log
    await recordSale(id, quantity, totalAmount, userId);
    await logAudit('SALE', userId, {
      productId: id,
      productName: product.name,
      quantity,
      oldStock,
      newStock: product.stock,
      totalAmount
    });

    await sendProductActionEmail('Sold', product, `Quantity remaining: ${product.stock}`);

    console.log(`Stock updated: ${product.name} - New stock: ${product.stock}, Threshold: ${product.threshold}`);

    // Check if stock is below threshold and send email
    const threshold = product.threshold || 10;
    if (product.stock < threshold) {
      console.log(`Triggering email: Stock ${product.stock} is below threshold ${threshold}`);
      await sendLowStockEmailToUser(product);
    } else {
      console.log(`No email: Stock ${product.stock} is above threshold ${threshold}`);
    }

    // Broadcast stock update
    broadcast({
      type: 'stock_update',
      data: {
        productId: id,
        productName: product.name,
        newStock: product.stock,
        threshold: product.threshold
      }
    });

    res.json({
      success: true,
      message: `Sold ${quantity} units. New stock: ${product.stock}`,
      product,
      sale: { quantity, totalAmount }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/alerts', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    const products = JSON.parse(data);
    const lowStockItems = products.filter(p => p.stock < (p.threshold || 10));
    if (lowStockItems.length > 0) {
      await sendLowStockEmail(lowStockItems);
    }
    res.json({ message: 'Alerts checked', lowStockItems });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/test-email', async (req, res) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.MANAGER_EMAIL,
      subject: 'Smart Stock Test Email',
      text: 'This is a test email from the Smart Stock application. If you receive this email, the SMTP settings are configured correctly.'
    };
    console.log('Attempting to send test email to:', process.env.MANAGER_EMAIL);
    const info = await transporter.sendMail(mailOptions);
    console.log('Test email sent successfully:', info.messageId);
    res.json({ success: true, message: 'Test email sent successfully', messageId: info.messageId });
  } catch (error) {
    console.error('Test email error:', error.message);
    console.error('Error code:', error.code);
    res.status(500).json({ error: error.message, code: error.code });
  }
});

// Additional functionality: Analytics
app.get('/analytics', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    const products = JSON.parse(data);
    const analytics = {};
    products.forEach(p => {
      const cat = p.category;
      if (!analytics[cat]) analytics[cat] = { count: 0, totalStock: 0 };
      analytics[cat].count++;
      analytics[cat].totalStock += p.stock;
    });
    res.json(Object.entries(analytics).map(([category, data]) => ({ category, ...data })));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Function to send email
async function sendLowStockEmail(items) {
  const itemsList = Array.isArray(items) ? items.map(item => `${item.name}: ${item.stock}`).join('\n') : `${items.name}: ${items.stock}`;
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.MANAGER_EMAIL,
    subject: 'Low Stock Alert',
    text: `The following items are low in stock:\n${itemsList}`
  };
  try {
    console.log('Attempting to send email to:', process.env.MANAGER_EMAIL);
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', info.messageId);
  } catch (error) {
    console.error('Email error:', error.message);
    console.error('Error code:', error.code);
  }
}

// Function to send email to user when stock is low after sale
async function sendLowStockEmailToUser(product) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.MANAGER_EMAIL || 'shivankwadke@gmail.com',
    subject: `Low Stock Alert: ${product.name}`,
    text: `Product "${product.name}" stock has fallen below the threshold.\n\nProduct Details:\n- Current Stock: ${product.stock}\n- Threshold: ${product.threshold || 10}\n- Price: ₹${product.price}\n\nPlease reorder or take necessary action. \n\nRegards,\nStockManager`
  };
  try {
    console.log('Attempting to send user email for product:', product.name);
    const info = await transporter.sendMail(mailOptions);
    console.log('User email sent successfully:', info.messageId);
  } catch (error) {
    console.error('User email error:', error.message);
    console.error('Error code:', error.code);
  }
}

async function sendProductActionEmail(action, product, detailText) {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.MANAGER_EMAIL || 'admin@smartstock.com',
    subject: `Product ${action}: ${product.name}`,
    text: `Product ${action} notification:\n\n- Product ID: ${product.id}\n- Product Name: ${product.name}\n- ${detailText}\n\nCurrent Stock: ${product.stock}\n- Category: ${product.category || 'N/A'}\n- Price: ${product.price != null ? '₹' + product.price : 'N/A'}`
  };

  try {
    console.log(`Attempting to send ${action} email for product:`, product.name);
    const info = await transporter.sendMail(mailOptions);
    console.log(`${action} email sent successfully:`, info.messageId);
  } catch (error) {
    console.error(`${action} email error:`, error.message);
    console.error('Error code:', error.code);
  }
}

// Advanced Analytics Endpoints
app.get('/analytics/profit-loss', async (req, res) => {
  try {
    const productsData = await fs.readFile(productsFile, 'utf8');
    const salesData = await fs.readFile(salesHistoryFile, 'utf8');
    const products = JSON.parse(productsData);
    const sales = JSON.parse(salesData);

    // Calculate profit/loss for each product
    const profitLossData = products.map(product => {
      const productSales = sales.filter(sale => sale.productId === product.id);
      const totalRevenue = productSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
      const totalCost = productSales.reduce((sum, sale) => sum + (sale.quantity * product.costPrice), 0);
      const profit = totalRevenue - totalCost;
      const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100) : 0;

      return {
        productId: product.id,
        productName: product.name,
        totalRevenue,
        totalCost,
        profit,
        profitMargin: Math.round(profitMargin * 100) / 100,
        unitsSold: productSales.reduce((sum, sale) => sum + sale.quantity, 0)
      };
    });

    res.json(profitLossData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/analytics/reorder-suggestions', async (req, res) => {
  try {
    const productsData = await fs.readFile(productsFile, 'utf8');
    const salesData = await fs.readFile(salesHistoryFile, 'utf8');
    const products = JSON.parse(productsData);
    const sales = JSON.parse(salesData);

    // Calculate average daily sales for each product
    const suggestions = products.map(product => {
      const productSales = sales.filter(sale => sale.productId === product.id);
      const totalSold = productSales.reduce((sum, sale) => sum + sale.quantity, 0);

      // Calculate days since first sale or last 30 days
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      const recentSales = productSales.filter(sale => new Date(sale.timestamp) > thirtyDaysAgo);
      const recentSold = recentSales.reduce((sum, sale) => sum + sale.quantity, 0);

      const avgDailySales = recentSold / 30;
      const suggestedReorder = Math.max(product.reorderPoint || 10, Math.ceil(avgDailySales * 7)); // 7 days buffer
      const shouldReorder = product.stock <= product.reorderPoint;

      return {
        productId: product.id,
        productName: product.name,
        currentStock: product.stock,
        reorderPoint: product.reorderPoint,
        avgDailySales: Math.round(avgDailySales * 100) / 100,
        suggestedReorderQuantity: suggestedReorder,
        shouldReorder,
        priority: product.stock === 0 ? 'critical' : product.stock <= product.reorderPoint ? 'high' : 'normal'
      };
    }).filter(suggestion => suggestion.shouldReorder);

    res.json(suggestions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/analytics/sales-trends', async (req, res) => {
  try {
    const salesData = await fs.readFile(salesHistoryFile, 'utf8');
    const sales = JSON.parse(salesData);

    // Group sales by date
    const trends = {};
    sales.forEach(sale => {
      const date = new Date(sale.timestamp).toISOString().split('T')[0];
      if (!trends[date]) {
        trends[date] = { date, totalSales: 0, totalRevenue: 0, items: [] };
      }
      trends[date].totalSales += sale.quantity;
      trends[date].totalRevenue += sale.totalAmount;
      trends[date].items.push({
        productId: sale.productId,
        quantity: sale.quantity,
        amount: sale.totalAmount
      });
    });

    res.json(Object.values(trends).sort((a, b) => new Date(b.date) - new Date(a.date)));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Audit Log Endpoint
app.get('/audit-log', async (req, res) => {
  try {
    const data = await fs.readFile(auditLogFile, 'utf8');
    const auditLog = JSON.parse(data);
    const { limit = 50, action, userId } = req.query;

    let filtered = auditLog;

    if (action) {
      filtered = filtered.filter(entry => entry.action === action);
    }

    if (userId) {
      filtered = filtered.filter(entry => entry.userId === userId);
    }

    // Sort by timestamp descending and limit results
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    filtered = filtered.slice(0, parseInt(limit));

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sales History Endpoint
app.get('/sales-history', async (req, res) => {
  try {
    const data = await fs.readFile(salesHistoryFile, 'utf8');
    const salesHistory = JSON.parse(data);
    const { limit = 100, productId, startDate, endDate } = req.query;

    let filtered = salesHistory;

    if (productId) {
      filtered = filtered.filter(sale => sale.productId === productId);
    }

    if (startDate) {
      filtered = filtered.filter(sale => new Date(sale.timestamp) >= new Date(startDate));
    }

    if (endDate) {
      filtered = filtered.filter(sale => new Date(sale.timestamp) <= new Date(endDate));
    }

    // Sort by timestamp descending and limit results
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    filtered = filtered.slice(0, parseInt(limit));

    res.json(filtered);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Barcode Generation Endpoint
app.post('/products/:id/generate-barcode', async (req, res) => {
  try {
    const data = await fs.readFile(productsFile, 'utf8');
    let products = JSON.parse(data);
    const { id } = req.params;

    const product = products.find(p => p.id == id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const barcode = generateBarcode();
    product.barcode = barcode;
    product.lastUpdated = new Date().toISOString();

    products = products.map(p => p.id == id ? product : p);
    await fs.writeFile(productsFile, JSON.stringify(products, null, 2));

    // Audit log
    await logAudit('GENERATE_BARCODE', req.body.userId || 'system', {
      productId: id,
      productName: product.name,
      barcode
    });

    res.json({ barcode, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export Data Endpoint
app.get('/export/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { format = 'json' } = req.query;

    let data;
    let filename;

    switch (type) {
      case 'products':
        data = await fs.readFile(productsFile, 'utf8');
        filename = 'products';
        break;
      case 'sales':
        data = await fs.readFile(salesHistoryFile, 'utf8');
        filename = 'sales-history';
        break;
      case 'audit':
        data = await fs.readFile(auditLogFile, 'utf8');
        filename = 'audit-log';
        break;
      default:
        return res.status(400).json({ error: 'Invalid export type.' });
    }

    if (format === 'csv') {
      // Convert JSON to CSV (simplified version)
      const jsonData = JSON.parse(data);
      if (jsonData.length === 0) {
        return res.status(400).json({ error: 'No data to export.' });
      }

      const headers = Object.keys(jsonData[0]).join(',');
      const rows = jsonData.map(row =>
        Object.values(row).map(value =>
          typeof value === 'object' ? JSON.stringify(value) : value
        ).join(',')
      );
      const csv = [headers, ...rows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
      res.send(csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.json"`);
      res.send(data);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// User Management Endpoints
app.get('/users', async (req, res) => {
  try {
    const data = await fs.readFile(usersFile, 'utf8');
    const users = JSON.parse(data);
    // Don't send passwords in response
    const safeUsers = users.map(user => {
      const { password, ...safeUser } = user;
      return safeUser;
    });
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/users', async (req, res) => {
  try {
    const data = await fs.readFile(usersFile, 'utf8');
    let users = JSON.parse(data);
    const { storeName, email, password, role = 'employee', permissions = ['read'] } = req.body;

    if (!storeName || !email || !password) {
      return res.status(400).json({ error: 'Store name, email, and password are required.' });
    }

    if (users.some(u => u.email === email)) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    const newUser = {
      id: (users.length + 1).toString(),
      storeName,
      email,
      password,
      role,
      permissions,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await fs.writeFile(usersFile, JSON.stringify(users, null, 2));

    // Audit log
    await logAudit('CREATE_USER', req.body.createdBy || 'system', {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role
    });

    const { password: _, ...safeUser } = newUser;
    res.status(201).json(safeUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Real-time WebSocket endpoint info
app.get('/ws-info', (req, res) => {
  res.json({
    websocketUrl: 'ws://localhost:8080',
    supportedEvents: ['stock_update', 'product_update', 'sale', 'audit']
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use(express.static(path.join(__dirname, 'main')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'main', 'index.html'));
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});