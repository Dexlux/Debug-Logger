# Debug Logger 安装和测试指南

## 开发环境安装

### 1. 克隆或下载项目
```bash
# 如果是从 Git 仓库克隆
git clone <repository-url>
cd debug-logger

# 或者直接使用当前目录的文件
```

### 2. 安装依赖
```bash
npm install
```

### 3. 编译项目
```bash
npm run compile
```

### 4. 在 VS Code 中测试扩展

#### 方法一：使用 F5 调试
1. 在 VS Code 中打开项目文件夹
2. 按 `F5` 启动扩展开发主机
3. 新的 VS Code 窗口将打开，扩展已加载

#### 方法二：使用调试配置
1. 在 VS Code 中打开项目
2. 转到调试视图 (`Ctrl+Shift+D`)
3. 选择 "运行扩展" 配置
4. 点击绿色播放按钮

## 测试扩展功能

### 1. 基本功能测试

在新打开的 VS Code 窗口中：

1. **打开测试文件**
   - 打开项目中的 `test.js` 文件
   - 或创建一个新的 `.js` 文件

2. **测试插入日志**
   - 将光标定位到任意代码行
   - 按下 `Alt+D`
   - 应该看到插入了类似 `console.error('test.js', 1) // DEBUG-LOG` 的日志

3. **测试删除日志**
   - 在包含调试日志的文件中
   - 按下 `Alt+C`
   - 所有带有 `// DEBUG-LOG` 标记的行应该被删除

4. **测试配置面板**
   - 按下 `Ctrl+Shift+P` 打开命令面板
   - 输入 "打开调试日志配置"
   - 配置面板应该打开

### 2. 配置测试

在配置面板中测试：

1. **修改模板**
   - 将模板改为 `console.log('DEBUG: ${fileName} line ${lineNumber}')`
   - 保存配置
   - 插入新日志验证模板是否生效

2. **修改快捷键**
   - 将插入快捷键改为 `ctrl+shift+d`
   - 保存配置
   - 测试新快捷键是否工作

3. **其他配置项**
   - 修改起始行号
   - 切换文件名包含选项
   - 更改日志方法

## 打包扩展

### 1. 安装 vsce
```bash
npm install -g vsce
```

### 2. 打包扩展
```bash
vsce package
```

这将生成一个 `.vsix` 文件，可以用于安装扩展。

### 3. 安装打包的扩展
```bash
code --install-extension debug-logger-1.0.0.vsix
```

## 发布扩展

### 1. 创建发布者账号
1. 访问 [Visual Studio Marketplace](https://marketplace.visualstudio.com/)
2. 创建发布者账号

### 2. 登录并发布
```bash
vsce login <publisher-name>
vsce publish
```

## 故障排除

### 编译错误
如果遇到编译错误：
```bash
# 清理并重新编译
rm -rf out
npm run compile
```

### 扩展不加载
1. 检查 `package.json` 中的 `main` 字段是否指向正确的文件
2. 确保 `out/extension.js` 文件存在
3. 检查控制台是否有错误信息

### 快捷键冲突
1. 打开 VS Code 快捷键设置 (`Ctrl+K Ctrl+S`)
2. 搜索冲突的快捷键
3. 在扩展配置中修改快捷键

## 开发调试

### 查看扩展日志
1. 在扩展开发主机中按 `Ctrl+Shift+I` 打开开发者工具
2. 在控制台中查看日志输出

### 重新加载扩展
在扩展开发主机中：
1. 按 `Ctrl+Shift+P`
2. 输入 "Developer: Reload Window"
3. 或者按 `Ctrl+R`

### 调试断点
1. 在源代码中设置断点
2. 在扩展开发主机中触发相应功能
3. 断点将在原始 VS Code 窗口中触发

## 项目结构说明

```
debug-logger/
├── src/                     # 源代码
│   ├── extension.ts         # 扩展入口点
│   ├── commands/           # 命令处理器
│   ├── config/             # 配置管理
│   ├── template/           # 模板引擎
│   ├── utils/              # 工具函数
│   └── webview/            # 配置界面
├── out/                    # 编译输出
├── .vscode/                # VS Code 配置
├── package.json            # 扩展清单
├── tsconfig.json           # TypeScript 配置
├── README.md               # 项目说明
├── CHANGELOG.md            # 更新日志
├── USAGE.md                # 使用指南
└── test.js                 # 测试文件
```

---

**祝你开发愉快！** 🎉