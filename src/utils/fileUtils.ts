import * as vscode from 'vscode';
import * as path from 'path';

export class FileUtils {
    /**
     * 获取当前活动编辑器
     */
    static getActiveEditor(): vscode.TextEditor | undefined {
        return vscode.window.activeTextEditor;
    }
    
    /**
     * 检查文件是否支持调试日志插入
     */
    static isSupportedFile(document: vscode.TextDocument): boolean {
        const supportedLanguages = [
            'javascript',
            'typescript',
            'javascriptreact',
            'typescriptreact',
            'vue',
            'svelte'
        ];
        
        return supportedLanguages.includes(document.languageId);
    }
    
    /**
     * 获取文件的相对路径
     */
    static getRelativePath(document: vscode.TextDocument): string {
        const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri);
        if (workspaceFolder) {
            return path.relative(workspaceFolder.uri.fsPath, document.uri.fsPath);
        }
        return path.basename(document.uri.fsPath);
    }
    
    /**
     * 获取文件名（不含扩展名）
     */
    static getFileNameWithoutExtension(document: vscode.TextDocument): string {
        const fileName = path.basename(document.uri.fsPath);
        return path.parse(fileName).name;
    }
    
    /**
     * 检测当前行的缩进
     */
    static getIndentation(document: vscode.TextDocument, lineNumber: number): string {
        if (lineNumber >= document.lineCount) {
            return '';
        }
        
        const line = document.lineAt(lineNumber);
        const match = line.text.match(/^(\s*)/);
        return match ? match[1] : '';
    }
    
    /**
     * 获取插入位置的缩进
     */
    static getInsertIndentation(editor: vscode.TextEditor): string {
        const position = editor.selection.active;
        const document = editor.document;
        
        // 如果当前行有内容，使用当前行的缩进
        const currentLine = document.lineAt(position.line);
        if (currentLine.text.trim().length > 0) {
            return this.getIndentation(document, position.line);
        }
        
        // 如果当前行为空，查找上一行的缩进
        for (let i = position.line - 1; i >= 0; i--) {
            const line = document.lineAt(i);
            if (line.text.trim().length > 0) {
                return this.getIndentation(document, i);
            }
        }
        
        return '';
    }
    
    /**
     * 查找包含调试日志标记的行
     */
    static findDebugLogLines(document: vscode.TextDocument): number[] {
        const debugLogLines: number[] = [];
        const debugLogRegex = /\/\/ DEBUG-LOG\s*$/;
        
        for (let i = 0; i < document.lineCount; i++) {
            const line = document.lineAt(i);
            if (debugLogRegex.test(line.text)) {
                debugLogLines.push(i);
            }
        }
        
        return debugLogLines;
    }
    
    /**
     * 检查行是否为调试日志
     */
    static isDebugLogLine(line: string): boolean {
        return /\/\/ DEBUG-LOG\s*$/.test(line);
    }
    
    /**
     * 显示信息消息
     */
    static showInfo(message: string): void {
        vscode.window.showInformationMessage(`Debug Logger: ${message}`);
    }
    
    /**
     * 显示警告消息
     */
    static showWarning(message: string): void {
        vscode.window.showWarningMessage(`Debug Logger: ${message}`);
    }
    
    /**
     * 显示错误消息
     */
    static showError(message: string): void {
        vscode.window.showErrorMessage(`Debug Logger: ${message}`);
    }
}