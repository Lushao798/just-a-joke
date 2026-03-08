// 引入需要的依赖包
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// 创建Express应用实例
const app = express();
// 服务器运行的端口号
const port = 9178;

// 连接SQLite数据库（没有会自动创建guestbook.db文件）
const db = new sqlite3.Database('guestbook.db', (err) => {
  if (err) {
    console.error('数据库连接失败：', err.message);
  } else {
    console.log('数据库连接成功！');
  }
});

// 创建留言表（如果不存在）
// 字段：id(自增主键)、name(留言人)、content(留言内容)、time(留言时间)
db.run(`CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  time DATETIME DEFAULT CURRENT_TIMESTAMP
)`, (err) => {
  if (err) {
    console.error('创建表失败：', err.message);
  } else {
    console.log('留言表已就绪（不存在则创建）');
  }
});

// 配置：解析表单提交的参数（替代body-parser，Express内置）
app.use(express.urlencoded({ extended: true }));
// 配置：静态文件目录（存放前端HTML/CSS）
app.use(express.static(path.join(__dirname, 'public')));

// 接口1：提交留言（接收前端表单的POST请求）
app.post('/submit', (req, res) => {
  // 获取表单里的「姓名」和「留言内容」
  const { name, content } = req.body;
  // 验证：姓名和内容不能为空
  if (!name || !content) {
    return res.status(400).send('姓名和留言内容不能为空！');
  }
  // 插入数据到数据库
  db.run('INSERT INTO messages (name, content) VALUES (?, ?)', [name, content], (err) => {
    if (err) {
      console.error('提交留言失败：', err.message);
      return res.status(500).send('留言提交失败，请重试！');
    }
    // 提交成功后跳回首页
    res.redirect('/');
  });
});

// 接口2：获取所有留言（供前端展示）
app.get('/messages', (req, res) => {
  // 按留言时间倒序查询（最新的在最前面）
  db.all('SELECT * FROM messages ORDER BY time DESC', (err, rows) => {
    if (err) {
      console.error('获取留言失败：', err.message);
      return res.status(500).send('获取留言失败，请重试！');
    }
    // 返回JSON格式的留言列表
    res.json(rows);
  });
});

// 启动服务器
app.listen(port, () => {
  console.log(`服务器已启动！请在浏览器访问：http://localhost:${port}`);
  console.log(`停止服务器可按：Ctrl + C`);
});