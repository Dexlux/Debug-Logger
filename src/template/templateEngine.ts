import * as vscode from 'vscode';
import * as path from 'path';

export interface TemplateVariables {
    fileName: string;
    lineNumber: number;
    timestamp: string;
    functionName?: string;
}

export class TemplateEngine {
    /**
     * 渲染模板
     */
    static render(template: string, variables: TemplateVariables): string {
        let result = template;
        
        // 替换变量
        result = result.replace(/\$\{fileName\}/g, variables.fileName);
        result = result.replace(/\$\{lineNumber\}/g, variables.lineNumber.toString());
        result = result.replace(/\$\{timestamp\}/g, variables.timestamp);
        
        if (variables.functionName) {
            result = result.replace(/\$\{functionName\}/g, variables.functionName);
        }
        
        return result;
    }
    
    /**
     * 获取当前文件的模板变量
     */
    static getTemplateVariables(
        editor: vscode.TextEditor,
        lineNumber: number,
        includeFileName: boolean = true
    ): TemplateVariables {
        const document = editor.document;
        const fileName = includeFileName ? path.basename(document.fileName) : '';
        const timestamp = new Date().toLocaleTimeString();
        
        // 尝试获取当前函数名（简单实现）
        const functionName = this.getCurrentFunctionName(editor);
        
        return {
            fileName,
            lineNumber,
            timestamp,
            functionName
        };
    }
    
    /**
     * 简单的函数名检测（可以根据需要扩展）
     */
    private static getCurrentFunctionName(editor: vscode.TextEditor): string | undefined {
        const document = editor.document;
        const position = editor.selection.active;
        
        // 向上查找函数定义
        for (let i = position.line; i >= 0; i--) {
            const line = document.lineAt(i).text;
            
            // 匹配 JavaScript/TypeScript 函数定义
            const functionMatch = line.match(/(?:function\s+(\w+)|(\w+)\s*[:=]\s*(?:function|\(.*\)\s*=>)|class\s+(\w+)|(\w+)\s*\(.*\)\s*\{)/);
            if (functionMatch) {
                return functionMatch[1] || functionMatch[2] || functionMatch[3] || functionMatch[4];
            }
        }
        
        return undefined;
    }
    
    /**
     * 验证模板语法
     */
    static validateTemplate(template: string): { isValid: boolean; error?: string } {
        try {
            // 检查是否包含有效的变量占位符
            const validVariables = ['fileName', 'lineNumber', 'timestamp', 'functionName'];
            const variablePattern = /\$\{(\w+)\}/g;
            let match;
            
            while ((match = variablePattern.exec(template)) !== null) {
                const variableName = match[1];
                if (!validVariables.includes(variableName)) {
                    return {
                        isValid: false,
                        error: `未知变量: ${variableName}。支持的变量: ${validVariables.join(', ')}`
                    };
                }
            }
            
            return { isValid: true };
        } catch (error) {
            return {
                isValid: false,
                error: `模板语法错误: ${error}`
            };
        }
    }
}