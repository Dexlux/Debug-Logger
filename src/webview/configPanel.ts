import * as vscode from 'vscode';
import { ConfigManager, DebugLoggerConfig } from '../config/configManager';
import { TemplateEngine } from '../template/templateEngine';

export class ConfigPanelProvider {
    private panel: vscode.WebviewPanel | undefined;
    
    constructor(
        private extensionUri: vscode.Uri,
        private configManager: ConfigManager
    ) {}
    
    /**
     * 显示配置面板
     */
    public show(): void {
        if (this.panel) {
            this.panel.reveal();
            return;
        }
        
        this.panel = vscode.window.createWebviewPanel(
            'debugLoggerConfig',
            'Debug Logger 配置',
            vscode.ViewColumn.One,
            {
                enableScripts: true,
                retainContextWhenHidden: true
            }
        );
        
        this.panel.webview.html = this.getWebviewContent();
        
        // 处理来自webview的消息
        this.panel.webview.onDidReceiveMessage(
            async (message) => {
                await this.handleMessage(message);
            }
        );
        
        // 面板关闭时清理
        this.panel.onDidDispose(() => {
            this.panel = undefined;
        });
        
        // 发送当前配置到webview
        this.sendCurrentConfig();
    }
    
    /**
     * 处理来自webview的消息
     */
    private async handleMessage(message: any): Promise<void> {
        switch (message.command) {
            case 'getConfig':
                this.sendCurrentConfig();
                break;
                
            case 'updateConfig':
                await this.updateConfig(message.config);
                break;
                
            case 'resetConfig':
                await this.resetConfig();
                break;
                
            case 'validateTemplate':
                this.validateTemplate(message.template);
                break;
                
            case 'previewTemplate':
                this.previewTemplate(message.template);
                break;
        }
    }
    
    /**
     * 发送当前配置到webview
     */
    private sendCurrentConfig(): void {
        if (!this.panel) return;
        
        const config = this.configManager.getConfig();
        this.panel.webview.postMessage({
            command: 'configData',
            config: config
        });
    }
    
    /**
     * 更新配置
     */
    private async updateConfig(config: Partial<DebugLoggerConfig>): Promise<void> {
        try {
            await this.configManager.updateConfigs(config);
            
            if (this.panel) {
                this.panel.webview.postMessage({
                    command: 'updateResult',
                    success: true,
                    message: '配置已保存'
                });
            }
            
            // 发送更新后的配置
            this.sendCurrentConfig();
            
        } catch (error) {
            if (this.panel) {
                this.panel.webview.postMessage({
                    command: 'updateResult',
                    success: false,
                    message: `保存配置失败: ${error}`
                });
            }
        }
    }
    
    /**
     * 重置配置
     */
    private async resetConfig(): Promise<void> {
        try {
            await this.configManager.resetConfig();
            
            if (this.panel) {
                this.panel.webview.postMessage({
                    command: 'resetResult',
                    success: true,
                    message: '配置已重置为默认值'
                });
            }
            
            // 发送重置后的配置
            this.sendCurrentConfig();
            
        } catch (error) {
            if (this.panel) {
                this.panel.webview.postMessage({
                    command: 'resetResult',
                    success: false,
                    message: `重置配置失败: ${error}`
                });
            }
        }
    }
    
    /**
     * 验证模板
     */
    private validateTemplate(template: string): void {
        if (!this.panel) return;
        
        const validation = TemplateEngine.validateTemplate(template);
        
        this.panel.webview.postMessage({
            command: 'templateValidation',
            isValid: validation.isValid,
            error: validation.error
        });
    }
    
    /**
     * 预览模板
     */
    private previewTemplate(template: string): void {
        if (!this.panel) return;
        
        try {
            const sampleVariables = {
                fileName: 'example.js',
                lineNumber: 1,
                timestamp: new Date().toLocaleTimeString(),
                functionName: 'myFunction'
            };
            
            const preview = TemplateEngine.render(template, sampleVariables);
            
            this.panel.webview.postMessage({
                command: 'templatePreview',
                preview: `${preview} // DEBUG-LOG`
            });
            
        } catch (error) {
            this.panel.webview.postMessage({
                command: 'templatePreview',
                preview: `预览失败: ${error}`
            });
        }
    }
    
    /**
     * 获取webview内容
     */
    private getWebviewContent(): string {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Debug Logger 配置</title>
    <style>
        body {
            font-family: var(--vscode-font-family);
            font-size: var(--vscode-font-size);
            color: var(--vscode-foreground);
            background-color: var(--vscode-editor-background);
            padding: 20px;
            margin: 0;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
        }
        
        .section {
            margin-bottom: 30px;
            padding: 20px;
            border: 1px solid var(--vscode-panel-border);
            border-radius: 6px;
            background-color: var(--vscode-panel-background);
        }
        
        .section-title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 15px;
            color: var(--vscode-textLink-foreground);
        }
        
        .form-group {
            margin-bottom: 15px;
        }
        
        label {
            display: block;
            margin-bottom: 5px;
            font-weight: bold;
        }
        
        input, select, textarea {
            width: 100%;
            padding: 8px;
            border: 1px solid var(--vscode-input-border);
            background-color: var(--vscode-input-background);
            color: var(--vscode-input-foreground);
            border-radius: 3px;
            font-family: inherit;
            font-size: inherit;
        }
        
        textarea {
            resize: vertical;
            min-height: 60px;
        }
        
        .checkbox-group {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .checkbox-group input[type="checkbox"] {
            width: auto;
        }
        
        .button-group {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        
        button {
            padding: 8px 16px;
            border: none;
            border-radius: 3px;
            cursor: pointer;
            font-family: inherit;
            font-size: inherit;
        }
        
        .btn-primary {
            background-color: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
        }
        
        .btn-primary:hover {
            background-color: var(--vscode-button-hoverBackground);
        }
        
        .btn-secondary {
            background-color: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        
        .btn-secondary:hover {
            background-color: var(--vscode-button-secondaryHoverBackground);
        }
        
        .preview-box {
            background-color: var(--vscode-textCodeBlock-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 3px;
            padding: 10px;
            font-family: var(--vscode-editor-font-family);
            font-size: var(--vscode-editor-font-size);
            margin-top: 10px;
            white-space: pre-wrap;
        }
        
        .error {
            color: var(--vscode-errorForeground);
            font-size: 12px;
            margin-top: 5px;
        }
        
        .success {
            color: var(--vscode-terminal-ansiGreen);
            font-size: 12px;
            margin-top: 5px;
        }
        
        .help-text {
            font-size: 12px;
            color: var(--vscode-descriptionForeground);
            margin-top: 5px;
        }
        
        .variable-list {
            background-color: var(--vscode-textCodeBlock-background);
            border: 1px solid var(--vscode-panel-border);
            border-radius: 3px;
            padding: 10px;
            margin-top: 10px;
            font-family: var(--vscode-editor-font-family);
            font-size: 12px;
        }
        
        .variable-item {
            margin-bottom: 5px;
        }
        
        .variable-name {
            color: var(--vscode-symbolIcon-variableForeground);
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Debug Logger 配置</h1>
        
        <div class="section">
            <div class="section-title">模板设置</div>
            
            <div class="form-group">
                <label for="template">日志模板</label>
                <textarea id="template" placeholder="console.error('\${fileName}', \${lineNumber})"></textarea>
                <div class="help-text">支持的变量：\${fileName}, \${lineNumber}, \${timestamp}, \${functionName}</div>
                <div class="variable-list">
                    <div class="variable-item"><span class="variable-name">\${fileName}</span> - 文件名</div>
                    <div class="variable-item"><span class="variable-name">\${lineNumber}</span> - 行号</div>
                    <div class="variable-item"><span class="variable-name">\${timestamp}</span> - 时间戳</div>
                    <div class="variable-item"><span class="variable-name">\${functionName}</span> - 函数名（如果可检测）</div>
                </div>
                <div id="templateError" class="error" style="display: none;"></div>
                <div class="preview-box" id="templatePreview">预览将在这里显示...</div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">基本设置</div>
            
            <div class="form-group">
                <label for="logMethod">日志方法</label>
                <select id="logMethod">
                    <option value="console.log">console.log</option>
                    <option value="console.error">console.error</option>
                    <option value="console.warn">console.warn</option>
                    <option value="console.info">console.info</option>
                </select>
            </div>
            
            <div class="form-group">
                <label for="startLineNumber">起始行号</label>
                <input type="number" id="startLineNumber" min="1" value="1">
            </div>
            
            <div class="form-group">
                <div class="checkbox-group">
                    <input type="checkbox" id="includeFileName">
                    <label for="includeFileName">包含文件名</label>
                </div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-title">快捷键设置</div>
            
            <div class="form-group">
                <label for="insertKeybinding">插入日志快捷键</label>
                <input type="text" id="insertKeybinding" placeholder="alt+d">
                <div class="help-text">格式：ctrl+shift+l, alt+d, cmd+k 等</div>
            </div>
            
            <div class="form-group">
            <div class="form-group">
                <label for="removeKeybinding">删除日志快捷键</label>
                <input type="text" id="removeKeybinding" placeholder="alt+c">
                <div class="help-text">删除当前文件所有调试日志的快捷键</div>
            </div>
            
            <div class="form-group">
                <label for="resetKeybinding">重置计数器快捷键</label>
                <input type="text" id="resetKeybinding" placeholder="alt+r">
                <div class="help-text">重置当前文件行号计数器的快捷键</div>
            </div>
        </div>
        
        <div class="button-group">
            <button class="btn-primary" onclick="saveConfig()">保存配置</button>
            <button class="btn-secondary" onclick="resetConfig()">重置为默认</button>
            <button class="btn-secondary" onclick="previewTemplate()">预览模板</button>
        </div>
        
        <div id="message" style="margin-top: 15px;"></div>
    </div>

    <script>
        const vscode = acquireVsCodeApi();
        
        // 页面加载时获取配置
        window.addEventListener('load', () => {
            vscode.postMessage({ command: 'getConfig' });
        });
        
        // 监听模板输入变化
        document.getElementById('template').addEventListener('input', (e) => {
            validateTemplate(e.target.value);
        });
        
        // 处理来自扩展的消息
        window.addEventListener('message', event => {
            const message = event.data;
            
            switch (message.command) {
                case 'configData':
                    loadConfig(message.config);
                    break;
                    
                case 'updateResult':
                case 'resetResult':
                    showMessage(message.message, message.success ? 'success' : 'error');
                    break;
                    
                case 'templateValidation':
                    showTemplateValidation(message.isValid, message.error);
                    break;
                    
                case 'templatePreview':
                    showTemplatePreview(message.preview);
                    break;
            }
        });
        
        function loadConfig(config) {
            document.getElementById('template').value = config.template;
            document.getElementById('logMethod').value = config.logMethod;
            document.getElementById('startLineNumber').value = config.startLineNumber;
            document.getElementById('includeFileName').checked = config.includeFileName;
            document.getElementById('includeFileName').checked = config.includeFileName;
            document.getElementById('insertKeybinding').value = config.insertKeybinding;
            document.getElementById('removeKeybinding').value = config.removeKeybinding;
            document.getElementById('resetKeybinding').value = config.resetKeybinding || 'alt+r';
            
            // 验证并预览模板
            validateTemplate(config.template);
            previewTemplate();
        }
        
        function saveConfig() {
            const config = {
                template: document.getElementById('template').value,
                logMethod: document.getElementById('logMethod').value,
                startLineNumber: parseInt(document.getElementById('startLineNumber').value),
                includeFileName: document.getElementById('includeFileName').checked,
                includeFileName: document.getElementById('includeFileName').checked,
                insertKeybinding: document.getElementById('insertKeybinding').value,
                removeKeybinding: document.getElementById('removeKeybinding').value,
                resetKeybinding: document.getElementById('resetKeybinding').value
            };
            
            vscode.postMessage({
                command: 'updateConfig',
                config: config
            });
        }
        
        function resetConfig() {
            if (confirm('确定要重置所有配置为默认值吗？')) {
                vscode.postMessage({ command: 'resetConfig' });
            }
        }
        
        function validateTemplate(template) {
            vscode.postMessage({
                command: 'validateTemplate',
                template: template
            });
        }
        
        function previewTemplate() {
            const template = document.getElementById('template').value;
            vscode.postMessage({
                command: 'previewTemplate',
                template: template
            });
        }
        
        function showTemplateValidation(isValid, error) {
            const errorElement = document.getElementById('templateError');
            if (isValid) {
                errorElement.style.display = 'none';
            } else {
                errorElement.textContent = error;
                errorElement.style.display = 'block';
            }
        }
        
        function showTemplatePreview(preview) {
            document.getElementById('templatePreview').textContent = preview;
        }
        
        function showMessage(message, type) {
            const messageElement = document.getElementById('message');
            messageElement.textContent = message;
            messageElement.className = type;
            
            // 3秒后清除消息
            setTimeout(() => {
                messageElement.textContent = '';
                messageElement.className = '';
            }, 3000);
        }
    </script>
</body>
</html>`;
    }
}