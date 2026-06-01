# 🎯 今天去哪玩？— 银川随机选择器

一个基于 Electron 的桌面转盘应用，内置银川吃喝玩乐地点，随机帮你决定今天去哪儿。

## 功能

- 🎡 **Canvas 转盘**：彩色扇形分区，点击开始匀速旋转，再点停止，2 秒缓出减速后出结果
- 📍 **38 个银川预设地点**：美食、公园、购物、娱乐、景点五大分类
- 🏷️ **分类筛选**：可按类别过滤，只从选中类别中随机
- ✏️ **地点管理**：自由添加/删除/启用禁用，数据本地持久化
- 📋 **历史记录**：记录每次抽选结果，支持「不重复」模式
- ⌨️ **键盘快捷键**：空格 = 开始/停止，Esc = 关闭弹窗

## 运行方式

```bash
# 1. 进入项目目录
cd yinchuan-roulette

# 2. 安装依赖（首次运行）
npm install

# 3. 如果 Electron 二进制下载失败（国内网络问题），设置镜像后重装
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm install

# 4. 启动应用
npm start
```

> **提示**：如果 `npm install` 后 Electron 无法启动，请参考下方 [常见问题](#常见问题)。

## 项目结构

```
yinchuan-roulette/
├── main.js              # Electron 主进程
├── preload.js           # 安全 IPC 桥接
├── package.json
├── renderer/
│   ├── index.html       # 主界面
│   ├── style.css        # 暗色主题样式
│   ├── roulette.js      # Canvas 转盘（绘制 + 旋转动画）
│   ├── data.js          # 银川预设数据 + localStorage 管理
│   └── app.js           # 交互逻辑 & 事件绑定
└── README.md
```

## 常见问题

### Electron 安装失败 / 启动报错

由于网络原因，`npm install` 可能无法从 GitHub 下载 Electron 二进制文件。

**解决方法**：

```bash
# 1. 删除已有安装
rm -rf node_modules package-lock.json

# 2. 使用淘宝镜像安装
set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
npm install

# 3. 手动运行安装脚本
node node_modules/electron/install.js
```

如果仍有问题，可以手动下载 Electron 并解压到 `node_modules/electron/dist/` 目录。

### 窗口无法显示

确保系统有图形界面环境。Electron 需要桌面环境才能打开窗口，不支持纯命令行服务器环境。

## 技术栈

- Electron 33
- 原生 HTML/CSS/JS（无框架）
- Canvas 2D API
- Web Audio API（可选音效）
- localStorage 数据持久化
