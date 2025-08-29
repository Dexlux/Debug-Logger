import * as vscode from 'vscode';
import { ConfigManager } from '../config/configManager';
import { TemplateEngine } from '../template/templateEngine';
import { LineCounter } from '../utils/lineCounter';
import { FileUtils } from '../utils/fileUtils';

export class InsertLogCommand {
    private lineCounter: LineCounter;
    
    constructor(
        private configManager: ConfigManager,
        private context: vscode.ExtensionContext
    ) {
        this.lineCounter = new LineCounter(context);
    }
    
    /**
     * 执行插入日志命令
     */
    async execute(): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            FileUtils.showWarning('没有活动的编辑器');
            return;
        }
        
        const document = editor.document;
        if (!FileUtils.isSupportedFile(document)) {
            FileUtils.showWarning('当前文件类型不支持调试日志插入');
            return;
        }
        
        try {
            const config = this.configManager.getConfig();
            
            // 验证模板
            const templateValidation = TemplateEngine.validateTemplate(config.template);
            if (!templateValidation.isValid) {
                FileUtils.showError(`模板错误: ${templateValidation.error}`);
                return;
            }
            
            // 获取行号
            const filePath = document.uri.fsPath;
            const lineNumber = this.lineCounter.getLineNumber(filePath, config.startLineNumber);
            
            // 获取模板变量
            const templateVariables = TemplateEngine.getTemplateVariables(
                editor,
                lineNumber,
                config.includeFileName
            );
            
            // 渲染模板
            const logCode = TemplateEngine.render(config.template, templateVariables);
            
            // 获取插入位置和缩进
            const position = editor.selection.active;
            const indentation = FileUtils.getInsertIndentation(editor);
            
            // 构建完整的插入内容，添加换行符和分号
            const insertText = `${indentation}\n${indentation}${logCode}; // DEBUG-LOG`;
            
            // 执行插入
            await editor.edit(editBuilder => {
                editBuilder.insert(position, insertText);
            });
            
            // 移动光标到插入行的下一行（考虑添加的换行符）
            const newPosition = new vscode.Position(position.line + 2, indentation.length);
            editor.selection = new vscode.Selection(newPosition, newPosition);
            
            FileUtils.showInfo(`已插入调试日志 (行号: ${lineNumber})`);
            
        } catch (error) {
            FileUtils.showError(`插入日志失败: ${error}`);
        }
    }
    
    /**
     * 在指定位置插入日志
     */
    async insertAtPosition(position: vscode.Position): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            return;
        }
        
        const document = editor.document;
        if (!FileUtils.isSupportedFile(document)) {
            return;
        }
        
        try {
            const config = this.configManager.getConfig();
            const filePath = document.uri.fsPath;
            const lineNumber = this.lineCounter.getLineNumber(filePath, config.startLineNumber);
            
            const templateVariables = TemplateEngine.getTemplateVariables(
                editor,
                lineNumber,
                config.includeFileName
            );
            
            const logCode = TemplateEngine.render(config.template, templateVariables);
            const indentation = FileUtils.getIndentation(document, position.line);
            const insertText = `${indentation}\n${indentation}${logCode}; // DEBUG-LOG`;
            
            await editor.edit(editBuilder => {
                editBuilder.insert(position, insertText);
            });
            
        } catch (error) {
            FileUtils.showError(`插入日志失败: ${error}`);
        }
    }
    
    /**
     * 批量插入日志
     */
    async insertMultiple(positions: vscode.Position[]): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor || positions.length === 0) {
            return;
        }
        
        try {
            // 按行号倒序排列，避免插入时位置偏移
            const sortedPositions = positions.sort((a, b) => b.line - a.line);
            
            for (const position of sortedPositions) {
                await this.insertAtPosition(position);
            }
            
            FileUtils.showInfo(`已批量插入 ${positions.length} 个调试日志`);
            
        } catch (error) {
            FileUtils.showError(`批量插入日志失败: ${error}`);
        }
    }
    
    /**
     * 重置当前文件的行号计数器
     */
    async resetCounter(): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            FileUtils.showWarning('没有活动的编辑器');
            return;
        }
        
        const document = editor.document;
        if (!FileUtils.isSupportedFile(document)) {
            FileUtils.showWarning('当前文件类型不支持调试日志操作');
            return;
        }
        
        try {
            const config = this.configManager.getConfig();
            const filePath = document.uri.fsPath;
            
            // 重置当前文件的计数器
            this.lineCounter.resetLineNumber(filePath, config.startLineNumber);
            
            FileUtils.showInfo(`已重置当前文件的行号计数器为 ${config.startLineNumber}`);
            
        } catch (error) {
            FileUtils.showError(`重置计数器失败: ${error}`);
        }
    }
}