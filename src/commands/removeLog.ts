import * as vscode from 'vscode';
import { ConfigManager } from '../config/configManager';
import { FileUtils } from '../utils/fileUtils';

export class RemoveLogCommand {
    constructor(private configManager: ConfigManager) {}
    
    /**
     * 执行删除日志命令
     */
    async execute(): Promise<void> {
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
            const debugLogLines = FileUtils.findDebugLogLines(document);
            
            if (debugLogLines.length === 0) {
                FileUtils.showInfo('当前文件中没有找到调试日志');
                return;
            }
            
            // 按行号倒序删除，避免删除时行号偏移
            const sortedLines = debugLogLines.sort((a, b) => b - a);
            
            await editor.edit(editBuilder => {
                for (const lineNumber of sortedLines) {
                    const line = document.lineAt(lineNumber);
                    // 删除整行（包括换行符）
                    const range = new vscode.Range(
                        lineNumber, 0,
                        lineNumber + 1, 0
                    );
                    editBuilder.delete(range);
                }
            });
            
            FileUtils.showInfo(`已删除 ${debugLogLines.length} 个调试日志`);
            
        } catch (error) {
            FileUtils.showError(`删除日志失败: ${error}`);
        }
    }
    
    /**
     * 删除指定范围内的调试日志
     */
    async removeInRange(startLine: number, endLine: number): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            return;
        }
        
        const document = editor.document;
        if (!FileUtils.isSupportedFile(document)) {
            return;
        }
        
        try {
            const debugLogLines = FileUtils.findDebugLogLines(document);
            const linesInRange = debugLogLines.filter(
                line => line >= startLine && line <= endLine
            );
            
            if (linesInRange.length === 0) {
                FileUtils.showInfo('指定范围内没有找到调试日志');
                return;
            }
            
            // 按行号倒序删除
            const sortedLines = linesInRange.sort((a, b) => b - a);
            
            await editor.edit(editBuilder => {
                for (const lineNumber of sortedLines) {
                    const line = document.lineAt(lineNumber);
                    const range = new vscode.Range(
                        lineNumber, 0,
                        lineNumber + 1, 0
                    );
                    editBuilder.delete(range);
                }
            });
            
            FileUtils.showInfo(`已删除范围内 ${linesInRange.length} 个调试日志`);
            
        } catch (error) {
            FileUtils.showError(`删除范围内日志失败: ${error}`);
        }
    }
    
    /**
     * 删除选中区域的调试日志
     */
    async removeInSelection(): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            return;
        }
        
        const selection = editor.selection;
        if (selection.isEmpty) {
            // 如果没有选中内容，删除当前行的调试日志
            await this.removeCurrentLine();
            return;
        }
        
        const startLine = selection.start.line;
        const endLine = selection.end.line;
        
        await this.removeInRange(startLine, endLine);
    }
    
    /**
     * 删除当前行的调试日志
     */
    async removeCurrentLine(): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            return;
        }
        
        const document = editor.document;
        const currentLine = editor.selection.active.line;
        
        if (currentLine >= document.lineCount) {
            return;
        }
        
        const line = document.lineAt(currentLine);
        
        if (FileUtils.isDebugLogLine(line.text)) {
            try {
                await editor.edit(editBuilder => {
                    const range = new vscode.Range(
                        currentLine, 0,
                        currentLine + 1, 0
                    );
                    editBuilder.delete(range);
                });
                
                FileUtils.showInfo('已删除当前行的调试日志');
                
            } catch (error) {
                FileUtils.showError(`删除当前行日志失败: ${error}`);
            }
        } else {
            FileUtils.showInfo('当前行不是调试日志');
        }
    }
    
    /**
     * 交互式删除调试日志
     */
    async removeInteractive(): Promise<void> {
        const editor = FileUtils.getActiveEditor();
        if (!editor) {
            return;
        }
        
        const document = editor.document;
        const debugLogLines = FileUtils.findDebugLogLines(document);
        
        if (debugLogLines.length === 0) {
            FileUtils.showInfo('当前文件中没有找到调试日志');
            return;
        }
        
        // 创建快速选择项
        const quickPickItems: vscode.QuickPickItem[] = debugLogLines.map(lineNumber => {
            const line = document.lineAt(lineNumber);
            return {
                label: `第 ${lineNumber + 1} 行`,
                description: line.text.trim(),
                detail: `行号: ${lineNumber + 1}`
            };
        });
        
        // 添加全部删除选项
        quickPickItems.unshift({
            label: '$(trash) 删除所有调试日志',
            description: `删除全部 ${debugLogLines.length} 个调试日志`,
            detail: '删除当前文件中的所有调试日志'
        });
        
        const selected = await vscode.window.showQuickPick(quickPickItems, {
            placeHolder: '选择要删除的调试日志',
            canPickMany: true
        });
        
        if (!selected || selected.length === 0) {
            return;
        }
        
        // 检查是否选择了删除所有
        const deleteAll = selected.some(item => item.label.includes('删除所有调试日志'));
        
        if (deleteAll) {
            await this.execute();
        } else {
            // 删除选中的特定行
            const linesToDelete = selected
                .map(item => {
                    const match = item.detail?.match(/行号: (\d+)/);
                    return match ? parseInt(match[1]) - 1 : -1;
                })
                .filter(line => line >= 0)
                .sort((a, b) => b - a); // 倒序删除
            
            try {
                await editor.edit(editBuilder => {
                    for (const lineNumber of linesToDelete) {
                        const range = new vscode.Range(
                            lineNumber, 0,
                            lineNumber + 1, 0
                        );
                        editBuilder.delete(range);
                    }
                });
                
                FileUtils.showInfo(`已删除 ${linesToDelete.length} 个调试日志`);
                
            } catch (error) {
                FileUtils.showError(`删除选中日志失败: ${error}`);
            }
        }
    }
}