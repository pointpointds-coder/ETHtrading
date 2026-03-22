const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 日志中间件
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// OKX API 代理 - 支持所有路径
app.get('/api/*', async (req, res) => {
  try {
    // 构建完整的 OKX API URL
    const targetUrl = `https://www.okx.com${req.originalUrl}`;
    console.log(`代理请求: ${targetUrl}`);
    
    const response = await axios({
      method: req.method,
      url: targetUrl,
      params: req.query,
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    // 直接返回 OKX 的数据
    res.json(response.data);
  } catch (error) {
    console.error('代理错误:', error.message);
    if (error.response) {
      res.status(error.response.status).json(error.response.data);
    } else {
      res.status(500).json({ 
        code: "-1", 
        msg: "代理服务器错误", 
        error: error.message 
      });
    }
  }
});

// 支持 POST 请求（如果需要）
app.post('/api/*', async (req, res) => {
  try {
    const targetUrl = `https://www.okx.com${req.originalUrl}`;
    console.log(`代理 POST: ${targetUrl}`);
    
    const response = await axios({
      method: req.method,
      url: targetUrl,
      data: req.body,
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('代理错误:', error.message);
    res.status(500).json({ code: "-1", msg: error.message });
  }
});

// 健康检查
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 根路径返回前端页面
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅ OKX 信号服务已启动`);
  console.log(`📍 本地访问: http://localhost:${PORT}`);
  console.log(`🌐 外网访问: http://你的服务器IP:${PORT}`);
  console.log(`⏰ 启动时间: ${new Date().toLocaleString()}\n`);
});