# 更新日志
# 更新日志

## [1.0.0] - 2025-08-28

### 新增功能
- 🎉 首次发布 Debug Logger 扩展
- ✨ 快速插入调试日志功能 (Alt+D)
- ✨ 批量删除调试日志功能 (Alt+C)
- ✨ 重置行号计数器功能 (Alt+R)
- ✨ 图形化配置面板
- ✨ 自定义模板系统，支持变量替换
- ✨ 自定义快捷键配置
- ✨ 自动行号递增管理
- ✨ 智能缩进检测
- ✨ 多文件类型支持 (JS, TS, JSX, TSX, Vue, Svelte)

### 输出格式增强
- ✨ 自动在日志前添加换行符，提高可读性
- ✨ 在日志末尾添加分号作为结束符
- ✨ 确保调试日志与其他代码清晰区分

### 核心特性
- **模板变量支持**：
  - `${fileName}` - 文件名
  - `${lineNumber}` - 自动递增行号
  - `${timestamp}` - 时间戳
  - `${functionName}` - 函数名检测
  
- **配置选项**：
  - 自定义日志模板
  - 可配置起始行号
  - 选择是否包含文件名
  - 多种日志方法 (console.log, console.error, console.warn, console.info)
  - 自定义快捷键绑定

- **用户体验**：
  - 实时模板预览
  - 模板语法验证
  - 直观的配置界面
  - 精确的日志标识和删除

### 技术实现
- 使用 `// DEBUG-LOG` 注释标记插件生成的日志
- 每个文件独立的行号计数系统
- 基于 VS Code 配置系统的设置持久化
- WebView 实现的图形化配置界面

### 支持的文件类型
- JavaScript (.js)
- TypeScript (.ts)
- React JSX (.jsx)
- React TSX (.tsx)
- Vue (.vue)
- Svelte (.svelte)

### 默认配置
```json
{
  "debugLogger.template": "console.error('${fileName}', ${lineNumber})",
  "debugLogger.startLineNumber": 1,
  "debugLogger.includeFileName": true,
  "debugLogger.logMethod": "console.error",
  "debugLogger.insertKeybinding": "alt+d",
  "debugLogger.removeKeybinding": "alt+c"
}
```

### 使用方法
1. 将光标定位到要插入日志的位置
2. 按下 `Alt+D` 插入调试日志
3. 按下 `Alt+C` 删除当前文件的所有调试日志
4. 使用命令面板打开配置界面进行个性化设置

---

**感谢使用 Debug Logger！** 🚀