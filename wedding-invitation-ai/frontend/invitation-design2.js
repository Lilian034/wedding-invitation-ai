// 婚禮請帖 AI 設計系統 JavaScript
class WeddingInvitationSystem {
    constructor() {
        // n8n webhook URL - 請替換為您的實際 n8n webhook URL
        this.n8nWebhookUrl = 'http://localhost:5678/webhook/wedding-invitation-ai',
        
        this.chatContainer = document.getElementById('chatContainer');
        this.sendButton = document.getElementById('sendButton');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.connectionStatus = document.getElementById('connectionStatus');
        
        this.initializeEventListeners();
        this.checkConnection();
        this.addWelcomeMessage();
    }

    initializeEventListeners() {
        // 發送按鈕點擊事件
        this.sendButton.addEventListener('click', () => this.generateInvitation());
        
        // Enter 鍵快速發送
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                this.generateInvitation();
            }
        });

        // 表單驗證
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('input', () => this.validateForm());
        });
    }

    // 檢查連接狀態
    async checkConnection() {
        this.updateConnectionStatus('connecting', '檢查連接中...');
        
        // 如果是默認的 URL，跳過連接測試
        if (this.n8nWebhookUrl.includes('your-n8n-instance.com')) {
            this.updateConnectionStatus('warning', '請設定 n8n URL');
            return;
        }

        try {
            // 使用 HEAD 請求或 GET 請求來測試連接，避免觸發 n8n 工作流程
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(this.n8nWebhookUrl.replace('/webhook/', '/health'), {
                method: 'GET',
                signal: controller.signal,
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                this.updateConnectionStatus('connected', '連接正常');
            } else {
                this.updateConnectionStatus('ready', '系統就緒');
            }
        } catch (error) {
            console.log('連接測試:', error.message);
            // 不顯示錯誤，直接顯示就緒狀態
            this.updateConnectionStatus('ready', '系統就緒');
        }
    }

    updateConnectionStatus(status, message) {
        this.connectionStatus.className = `status-indicator ${status}`;
        const icons = {
            connecting: 'ri-loader-line',
            connected: 'ri-wifi-line',
            ready: 'ri-check-line',
            warning: 'ri-alert-line',
            error: 'ri-wifi-off-line'
        };
        const icon = icons[status] || 'ri-wifi-line';
        this.connectionStatus.innerHTML = `<i class="${icon}"></i><span>${message}</span>`;
    }

    // 表單驗證
    validateForm() {
        const requiredFields = ['guestNameInput', 'groomNameInput', 'brideNameInput', 'weddingDateInput'];
        const isValid = requiredFields.every(fieldId => {
            const field = document.getElementById(fieldId);
            return field.value.trim() !== '';
        });

        this.sendButton.disabled = !isValid;
        this.sendButton.style.opacity = isValid ? '1' : '0.5';
    }

    // 添加歡迎訊息
    addWelcomeMessage() {
        const welcomeMessage = {
            type: 'assistant',
            content: '歡迎使用婚禮請帖 AI 設計系統！👰💒\n\n請填寫以下資訊，我將為您創建獨特的婚禮請帖：\n• 賓客姓名\n• 新郎新娘姓名\n• 婚禮日期時間\n• 婚禮地點\n• 設計風格偏好\n\n填寫完成後點擊「生成請帖」按鈕！'
        };
        this.addMessage(welcomeMessage);
    }

    // 生成請帖
    async generateInvitation() {
        // 收集表單數據
        const formData = this.collectFormData();
        
        // 驗證必填欄位
        if (!this.validateRequiredFields(formData)) {
            this.showError('請填寫必填欄位：賓客姓名、新郎姓名、新娘姓名、婚禮日期');
            return;
        }

        // 顯示用戶輸入
        this.addUserMessage(formData);
        
        // 顯示載入狀態
        this.showLoading(true);
        
        try {
            // 檢查是否為演示模式（未設定正確的 n8n URL）
            if (this.n8nWebhookUrl.includes('your-n8n-instance.com')) {
                // 演示模式 - 模擬回應
                await this.simulateResponse(formData);
            } else {
                // 實際發送到 n8n
                const response = await this.sendToN8n(formData);
                
                if (response.ok) {
                    const result = await response.json();
                    this.handleSuccessResponse(result);
                } else {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
            }
        } catch (error) {
            console.error('生成請帖失敗:', error);
            this.handleErrorResponse(error);
        } finally {
            this.showLoading(false);
        }
    }

    // 模擬回應（演示模式）
    async simulateResponse(formData) {
        // 模擬 API 延遲
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const mockResponse = {
            message: `✨ 為 ${formData.guestName} 生成的請帖已完成！\n\n🎨 採用${formData.style || '經典'}風格設計\n🌈 主色調：${formData.color || '優雅粉色'}\n💕 專為 ${formData.groomName} 和 ${formData.brideName} 的婚禮量身定制`,
            invitation: {
                style: formData.style || '經典',
                color: formData.color || '優雅粉色',
                date: formData.weddingDate,
                venue: formData.venue
            },
            imageUrl: 'data:image/svg+xml;base64,' + btoa(`
                <svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" style="stop-color:#fce7f3"/>
                            <stop offset="100%" style="stop-color:#f3e8ff"/>
                        </linearGradient>
                    </defs>
                    <rect width="400" height="600" fill="url(#bg)"/>
                    <text x="200" y="100" text-anchor="middle" font-family="serif" font-size="24" fill="#831843">婚禮邀請</text>
                    <text x="200" y="200" text-anchor="middle" font-family="serif" font-size="18" fill="#be185d">${formData.groomName}</text>
                    <text x="200" y="230" text-anchor="middle" font-family="serif" font-size="16" fill="#be185d">&amp;</text>
                    <text x="200" y="260" text-anchor="middle" font-family="serif" font-size="18" fill="#be185d">${formData.brideName}</text>
                    <text x="200" y="350" text-anchor="middle" font-family="serif" font-size="14" fill="#92400e">誠摯邀請</text>
                    <text x="200" y="380" text-anchor="middle" font-family="serif" font-size="16" fill="#92400e">${formData.guestName}</text>
                    <text x="200" y="450" text-anchor="middle" font-family="serif" font-size="12" fill="#374151">${formData.weddingDate || ''}</text>
                    <text x="200" y="470" text-anchor="middle" font-family="serif" font-size="12" fill="#374151">${formData.weddingTime || ''}</text>
                    <text x="200" y="500" text-anchor="middle" font-family="serif" font-size="12" fill="#374151">${formData.venue || ''}</text>
                </svg>
            `)
        };
        
        this.handleSuccessResponse(mockResponse);
    }

    // 收集表單數據
    collectFormData() {
        return {
            guestName: document.getElementById('guestNameInput').value.trim(),
            groomName: document.getElementById('groomNameInput').value.trim(),
            brideName: document.getElementById('brideNameInput').value.trim(),
            weddingDate: document.getElementById('weddingDateInput').value,
            weddingTime: document.getElementById('weddingTimeInput').value,
            venue: document.getElementById('venueInput').value.trim(),
            style: document.getElementById('styleInput').value,
            color: document.getElementById('colorInput').value,
            customRequirements: document.getElementById('command').value.trim(),
            timestamp: new Date().toISOString()
        };
    }

    // 驗證必填欄位
    validateRequiredFields(data) {
        return data.guestName && data.groomName && data.brideName && data.weddingDate;
    }

    // 發送到 n8n
    async sendToN8n(data) {
        const payload = {
            action: 'generate_invitation',
            data: data
        };

        return await fetch(this.n8nWebhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        });
    }

    // 添加用戶訊息
    addUserMessage(formData) {
        const message = {
            type: 'user',
            content: this.formatUserInput(formData)
        };
        this.addMessage(message);
    }

    // 格式化用戶輸入
    formatUserInput(data) {
        let content = `📝 請帖設計需求：\n\n`;
        content += `👥 賓客：${data.guestName}\n`;
        content += `🤵 新郎：${data.groomName}\n`;
        content += `👰 新娘：${data.brideName}\n`;
        content += `📅 日期：${this.formatDate(data.weddingDate)}`;
        
        if (data.weddingTime) {
            content += ` ${data.weddingTime}`;
        }
        content += `\n`;
        
        if (data.venue) {
            content += `📍 地點：${data.venue}\n`;
        }
        if (data.style) {
            content += `🎨 風格：${data.style}\n`;
        }
        if (data.color) {
            content += `🌈 色調：${data.color}\n`;
        }
        if (data.customRequirements) {
            content += `💭 額外需求：${data.customRequirements}\n`;
        }
        
        return content;
    }

    // 格式化日期
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-TW', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            weekday: 'long'
        });
    }

    // 處理成功回應
    handleSuccessResponse(result) {
        const message = {
            type: 'assistant',
            content: result.message || '✨ 請帖生成成功！',
            invitationData: result.invitation,
            imageUrl: result.imageUrl
        };
        this.addMessage(message);
        
        // 如果有生成的圖片，顯示預覽
        if (result.imageUrl) {
            this.showInvitationPreview(result.imageUrl, result.invitation);
        }
    }

    // 處理錯誤回應
    handleErrorResponse(error) {
        const message = {
            type: 'assistant',
            content: `❌ 生成失敗：${error.message}\n\n請檢查網路連接或聯繫系統管理員。`
        };
        this.addMessage(message);
    }

    // 顯示請帖預覽
    showInvitationPreview(imageUrl, invitationData) {
        const previewHtml = `
            <div class="invitation-preview mt-4 p-4 bg-gradient-to-br from-pink-50 to-purple-50 rounded-lg border-2 border-pink-200">
                <h3 class="text-lg font-semibold text-gray-800 mb-3">🎉 請帖預覽</h3>
                <div class="grid md:grid-cols-2 gap-4">
                    <div class="invitation-image">
                        <img src="${imageUrl}" alt="婚禮請帖" class="w-full rounded-lg shadow-lg" />
                    </div>
                    <div class="invitation-details">
                        <div class="text-sm text-gray-600 space-y-2">
                            ${invitationData ? this.formatInvitationDetails(invitationData) : ''}
                        </div>
                        <div class="mt-4 space-y-2">
                            <button onclick="window.weddingSystem.downloadInvitation('${imageUrl}')" 
                                    class="w-full bg-pink-500 hover:bg-pink-600 text-white py-2 px-4 rounded-lg transition-colors">
                                <i class="ri-download-line mr-2"></i>下載請帖
                            </button>
                            <button onclick="window.weddingSystem.shareInvitation('${imageUrl}')" 
                                    class="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors">
                                <i class="ri-share-line mr-2"></i>分享請帖
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // 將預覽添加到最後一條消息
        const lastMessage = this.chatContainer.lastElementChild;
        if (lastMessage) {
            lastMessage.innerHTML += previewHtml;
        }
    }

    // 格式化請帖詳情
    formatInvitationDetails(data) {
        return `
            <p><strong>設計風格：</strong>${data.style || '預設'}</p>
            <p><strong>主色調：</strong>${data.color || '預設'}</p>
            <p><strong>生成時間：</strong>${new Date().toLocaleString('zh-TW')}</p>
        `;
    }

    // 下載請帖
    async downloadInvitation(imageUrl) {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `婚禮請帖_${new Date().toISOString().split('T')[0]}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            this.showToast('✅ 請帖下載成功！');
        } catch (error) {
            console.error('下載失敗:', error);
            this.showToast('❌ 下載失敗，請稍後再試');
        }
    }

    // 分享請帖
    async shareInvitation(imageUrl) {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: '婚禮請帖',
                    text: '誠摯邀請您參加我們的婚禮！',
                    url: imageUrl
                });
                this.showToast('✅ 分享成功！');
            } catch (error) {
                console.error('分享失敗:', error);
                this.copyToClipboard(imageUrl);
            }
        } else {
            this.copyToClipboard(imageUrl);
        }
    }

    // 複製到剪貼板
    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('📋 連結已複製到剪貼板');
        } catch (error) {
            console.error('複製失敗:', error);
            this.showToast('❌ 複製失敗');
        }
    }

    // 添加訊息到聊天容器
    addMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}`;
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.innerHTML = this.formatMessageContent(message.content);
        
        messageDiv.appendChild(messageContent);
        this.chatContainer.appendChild(messageDiv);
        
        // 滾動到底部
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }

    // 格式化訊息內容
    formatMessageContent(content) {
        // 將換行符轉換為 HTML
        return content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }

    // 顯示載入狀態
    showLoading(show) {
        if (show) {
            this.loadingOverlay.classList.remove('hidden');
            this.sendButton.disabled = true;
            this.sendButton.textContent = '生成中...';
        } else {
            this.loadingOverlay.classList.add('hidden');
            this.sendButton.disabled = false;
            this.sendButton.textContent = '生成請帖';
            this.validateForm(); // 重新驗證表單狀態
        }
    }

    // 顯示錯誤訊息
    showError(message) {
        this.showToast(`❌ ${message}`, 'error');
    }

    // 顯示 Toast 通知
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ef4444' : '#10b981'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // 清除表單
    clearForm() {
        const inputs = document.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type === 'date' || input.type === 'time') {
                input.value = '';
            } else {
                input.value = '';
            }
        });
        this.validateForm();
    }

    // 重置聊天
    resetChat() {
        this.chatContainer.innerHTML = '';
        this.addWelcomeMessage();
        this.clearForm();
    }
}

// CSS 動畫
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .message {
        margin: 1rem 0;
        animation: fadeIn 0.3s ease;
    }
    
    .message.user .message-content {
        background: linear-gradient(135deg, #ec4899, #8b5cf6);
        color: white;
        padding: 1rem;
        border-radius: 1rem;
        margin-left: 2rem;
    }
    
    .message.assistant .message-content {
        background: #f8fafc;
        border: 1px solid #e2e8f0;
        padding: 1rem;
        border-radius: 1rem;
        margin-right: 2rem;
    }
    
    .invitation-preview {
        animation: scaleIn 0.5s ease;
    }
    
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    @keyframes scaleIn {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
    }
    
    .status-indicator {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 500;
    }
    
    .status-indicator.connected {
        background: #dcfce7;
        color: #166534;
    }
    
    .status-indicator.ready {
        background: #dbeafe;
        color: #1e40af;
    }
    
    .status-indicator.connecting {
        background: #fef3c7;
        color: #92400e;
    }
    
    .status-indicator.warning {
        background: #fed7aa;
        color: #c2410c;
    }
    
    .status-indicator.error {
        background: #fecaca;
        color: #991b1b;
    }
    
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
    }
    
    .loading-content {
        background: white;
        padding: 2rem;
        border-radius: 1rem;
        font-size: 1.125rem;
        font-weight: 600;
        color: #374151;
        animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
`;
document.head.appendChild(style);

// 初始化系統
document.addEventListener('DOMContentLoaded', () => {
    window.weddingSystem = new WeddingInvitationSystem();
});

// 設定配置 - 請修改這裡的 URL 為您的 n8n webhook 地址
const CONFIG = {
    n8nWebhookUrl: 'http://localhost:5678/webhook/wedding-invitation',
    // 如果您的 n8n 在本地運行，可以使用：
    // n8nWebhookUrl: 'http://localhost:5678/webhook/wedding-invitation',
    
    // 其他配置選項
    maxRetries: 3,
    timeout: 30000,
    enableLogging: true
};

// 導出配置供其他模塊使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { WeddingInvitationSystem, CONFIG };
}