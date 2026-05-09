const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'death-note-secret';

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// 管理员账号（密码已加密）
const admins = [
  { username: 'admin1', password: '' },
  { username: 'admin2', password: '' },
  { username: 'admin3', password: '' },
  { username: 'admin4', password: '' }
];

// 初始化管理员密码
const initPasswords = async () => {
  admins[0].password = await bcrypt.hash('death2024', 10);
  admins[1].password = await bcrypt.hash('note2024', 10);
  admins[2].password = await bcrypt.hash('reaper2024', 10);
  admins[3].password = await bcrypt.hash('grave2024', 10);
};
initPasswords();

// 内存数据存储
let graves = [];

// 认证中间件
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: '未授权' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: '令牌无效' });
    }
    req.user = user;
    next();
  });
};

// 登录接口
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  const admin = admins.find(a => a.username === username);
  if (!admin) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }

  const validPassword = await bcrypt.compare(password, admin.password);
  if (!validPassword) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({ token, username });
});

// 获取所有墓碑（分页）
app.get('/api/graves', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 9;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedGraves = graves
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(startIndex, endIndex);

  res.json({
    graves: paginatedGraves,
    total: graves.length,
    page,
    totalPages: Math.ceil(graves.length / limit)
  });
});

// 创建墓碑
app.post('/api/graves', (req, res) => {
  const { name, photo, createdBy } = req.body;

  const newGrave = {
    id: Date.now().toString(),
    name,
    photo,
    createdBy: createdBy || '匿名',
    incense: 0,
    scratches: [],
    createdAt: Date.now()
  };

  graves.push(newGrave);
  res.status(201).json(newGrave);
});

// 上香
app.post('/api/graves/:id/incense', (req, res) => {
  const { id } = req.params;
  const grave = graves.find(g => g.id === id);

  if (!grave) {
    return res.status(404).json({ message: '墓碑不存在' });
  }

  grave.incense += 1;
  res.json({ incense: grave.incense });
});

// 添加划痕
app.post('/api/graves/:id/scratch', (req, res) => {
  const { id } = req.params;
  const { scratch } = req.body;
  const grave = graves.find(g => g.id === id);

  if (!grave) {
    return res.status(404).json({ message: '墓碑不存在' });
  }

  grave.scratches.push(scratch);
  res.json({ scratches: grave.scratches });
});

// 删除墓碑（需要认证）
app.delete('/api/graves/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  graves = graves.filter(g => g.id !== id);
  res.json({ message: '删除成功' });
});

app.listen(PORT, () => {
  console.log(`死亡笔记服务器运行在 http://localhost:${PORT}`);
});
