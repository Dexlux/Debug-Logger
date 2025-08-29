// 测试新功能的示例文件
// 用于验证 Debug Logger 扩展的增强功能

function testBasicInsertion() {
    // 1. 在这里按 Alt+D 测试基本插入功能
    // 应该看到：
    // 
    // console.error('test-new-features.js', 1); // DEBUG-LOG
    
    const result = Math.random();
    return result;
}

function testMultipleInsertions() {
    // 2. 在这里按 Alt+D 测试多次插入
    // 应该看到行号递增：1, 2, 3...
    
    const step1 = "first step";
    
    // 3. 再次按 Alt+D
    
    const step2 = "second step";
    
    // 4. 再次按 Alt+D
    
    return { step1, step2 };
}

function testResetCounter() {
    // 5. 在上面插入几个日志后，按 Alt+R 重置计数器
    // 应该看到提示：已重置当前文件的行号计数器为 1
    
    // 6. 然后在这里按 Alt+D，应该重新从 1 开始计数
    
    return "counter reset test";
}

function testDeleteLogs() {
    // 7. 在插入多个日志后，按 Alt+C 删除所有调试日志
    // 所有带有 // DEBUG-LOG 标记的行都应该被删除
    
    return "delete test";
}

class TestClass {
    constructor() {
        // 8. 在类方法中测试插入功能
        this.data = [];
    }
    
    addItem(item) {
        // 9. 测试在类方法中的插入
        this.data.push(item);
        return this;
    }
    
    getItems() {
        // 10. 测试函数名检测功能（如果模板包含 ${functionName}）
        return this.data;
    }
}

// 测试步骤说明：
// 1. 打开这个文件
// 2. 将光标定位到注释指示的位置
// 3. 按相应的快捷键测试功能
// 4. 观察输出格式和行为是否符合预期

// 预期的日志格式：
// 
// console.error('test-new-features.js', 1); // DEBUG-LOG

// 快捷键测试清单：
// ✅ Alt+D - 插入调试日志
// ✅ Alt+C - 删除所有调试日志  
// ✅ Alt+R - 重置行号计数器

module.exports = {
    testBasicInsertion,
    testMultipleInsertions,
    testResetCounter,
    testDeleteLogs,
    TestClass
};