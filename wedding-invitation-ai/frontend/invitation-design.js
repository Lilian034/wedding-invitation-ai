// 婚禮請帖 AI 設計系統 - 配合 n8n 工作流程版本
console.log('🚀 婚禮請帖 AI 設計系統開始載入...');

// API 配置 - 配合您的 n8n 工作流程
const CONFIG = {
    N8N_WEBHOOK_URL: 'http://localhost:5678/webhook/wedding-invitation-ai',
    PDF_SERVICE_URL: 'http://localhost:3001'
};

// 簡化的請帖資訊表單模板
const INVITATION_FORM_TEMPLATE = {
    basicInfo: {
        title: '基本婚禮資訊',
        icon: 'ri-calendar-event-line',
        fields: {
            groomName: { label: '新郎姓名', type: 'text', value: '', required: true },
            brideName: { label: '新娘姓名', type: 'text', value: '', required: true },
            weddingDate: { label: '婚禮日期', type: 'date', value: '', required: true },
            weddingTime: { label: '婚禮時間', type: 'time', value: '', required: true },
            venue: { label: '婚禮地點', type: 'text', value: '', required: true },
            address: { label: '詳細地址', type: 'text', value: '' }
        }
    },
    personalStory: {
        title: '個人化故事',
        icon: 'ri-heart-line',
        fields: {
            loveStory: { 
                label: '新人愛情故事', 
                type: 'textarea', 
                value: '', 
                placeholder: '請分享您們的愛情故事，例如：如何相遇、求婚過程、難忘回憶等...',
                rows: 4
            },
            guestStory: {
                label: '與賓客的故事',
                type: 'textarea',
                value: '',
                placeholder: '描述新人與主要賓客的關係故事，例如：大學同窗、工作夥伴、家人朋友等特殊回憶...',
                rows: 4
            },
            specialFeatures: { 
                label: '婚禮特色', 
                type: 'textarea', 
                value: '', 
                placeholder: '描述您想要的婚禮特色，例如：海邊婚禮、復古主題、花園派對、傳統儀式等...',
                rows: 3
            }
        }
    },
    designPrefs: {
        title: '設計偏好',
        icon: 'ri-palette-line',
        fields: {
            colorScheme: { 
                label: '色彩偏好', 
                type: 'text', 
                value: '', 
                placeholder: '例如：溫暖的金色、浪漫的粉色、清新的綠色、典雅的藍色...'
            },
            style: { 
                label: '設計風格', 
                type: 'select', 
                value: '', 
                options: ['現代簡約', '復古典雅', '浪漫花卉', '自然清新', '奢華典雅', '文藝清新', '傳統中式', '歐式古典']
            },
            mood: {
                label: '整體氛圍',
                type: 'text',
                value: '',
                placeholder: '例如：溫馨浪漫、優雅高貴、活潑歡樂、寧靜祥和...'
            },
            backgroundStyle: {
                label: '背景圖片風格',
                type: 'select',
                value: '',
                options: ['花卉圖案', '幾何圖形', '自然風景', '抽象藝術', '水彩效果', '手繪插畫', '經典紋理', '現代線條']
            }
        }
    },
    contactInfo: {
        title: '聯絡資訊',
        icon: 'ri-mail-line',
        fields: {
            recipientEmail: {
                label: '接收信箱',
                type: 'email',
                value: '',
                required: true,
                placeholder: '請輸入要接收設計稿的 Email 地址'
            },
            recipientName: {
                label: '收件人姓名',
                type: 'text',
                value: '',
                placeholder: '收件人姓名（選填）'
            }
        }
    }
};

class WeddingInvitationAI {
    constructor() {
        console.log('🎨 初始化婚禮請帖 AI 系統...');
        
        this.currentChatId = 'chat-1';
        this.demoMode = false;
        this.isProcessing = false;
        this.chats = {
            'chat-1': {
                title: '新的請帖設計',
                date: new Date().toISOString().split('T')[0],
                formData: JSON.parse(JSON.stringify(INVITATION_FORM_TEMPLATE)),
                messages: [
                    {
                        type: 'ai',
                        content: '歡迎使用 AI 婚禮請帖設計系統！🎨✨\n\n我的工作流程：\n• 📝 使用 **Gemini AI** 根據您的故事生成個人化文案\n• 🖼️ 使用 **Hugging Face** 生成專屬背景圖片\n• 📄 製作完整的請帖設計\n• 📧 自動發送到指定信箱\n\n💡 **您可以直接告訴我：**\n• 婚禮日期時間和地點\n• 新郎新娘姓名\n• 喜歡的色彩和風格\n• 愛情故事或特殊要求\n\n例如：「我們是謝技敏和雯議卓，2025年7月19日在中原大學舉辦簡約風格的粉色系婚禮」\n\n然後我會立即為您生成專屬請帖！'
                    }
                ]
            }
        };
        
        this.init();
    }

    init() {
        console.log('🔄 開始初始化系統...');
        
        try {
            this.renderChatHistory();
            this.renderMessages();
            this.setupEventListeners();
            this.checkSystemStatus();
            
            console.log('✅ 系統初始化完成！');
        } catch (error) {
            console.error('❌ 初始化失敗:', error);
            this.showErrorMessage('系統初始化失敗：' + error.message);
        }
    }

    // 檢查 n8n 系統狀態
    async checkSystemStatus() {
        console.log('🔍 檢查 n8n 工作流程狀態...');
        
        try {
            const healthCheckResponse = await fetch(CONFIG.N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ 
                    action: 'health_check',
                    message: '系統狀態檢查' 
                }),
                signal: AbortSignal.timeout(5000)
            });
            
            console.log('n8n Webhook 回應狀態:', healthCheckResponse.status);
            
            if (healthCheckResponse.status === 200) {
                console.log('✅ n8n 工作流程連接成功');
                this.updateConnectionStatus('connected', 'n8n 工作流程已連接');
                this.updateServiceStatus('n8nStatus', 'text-green-600', '✓ 正常運行');
            } else {
                throw new Error(`n8n 回應異常: ${healthCheckResponse.status}`);
            }
            
        } catch (error) {
            console.error('❌ n8n 連接失敗:', error.message);
            this.updateConnectionStatus('error', 'n8n 工作流程離線');
            this.updateServiceStatus('n8nStatus', 'text-red-600', '✗ 離線');
        }
    }

    // 解析用戶輸入中的婚禮資訊
    parseWeddingInfoFromMessage(message) {
        const weddingInfo = {};
        
        // 解析日期 - 支援多種格式
        const datePatterns = [
            /(\d{4})年(\d{1,2})月(\d{1,2})日/,
            /(\d{4})-(\d{1,2})-(\d{1,2})/,
            /(\d{1,2})\/(\d{1,2})\/(\d{4})/
        ];
        
        for (const pattern of datePatterns) {
            const dateMatch = message.match(pattern);
            if (dateMatch) {
                const [, year, month, day] = dateMatch;
                weddingInfo.weddingDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
                break;
            }
        }
        
        // 解析時間
        const timeMatch = message.match(/(\d{1,2}):(\d{2})|下午(\d{1,2}):(\d{2})|上午(\d{1,2}):(\d{2})/);
        if (timeMatch) {
            const hour = timeMatch[1] || timeMatch[3] || timeMatch[5];
            const minute = timeMatch[2] || timeMatch[4] || timeMatch[6];
            let finalHour = parseInt(hour);
            if (message.includes('下午') && finalHour < 12) finalHour += 12;
            weddingInfo.weddingTime = `${finalHour.toString().padStart(2, '0')}:${minute}`;
        }
        
        // 解析地點 - 更靈活的匹配
        const venuePatterns = [
            /地點[：:]?\s*([^，,\n\*]+)/,
            /在\s*([^，,\n\*]+)\s*舉/,
            /([^，,\n]*大學[^，,\n]*)/,
            /([^，,\n]*酒店[^，,\n]*)/,
            /([^，,\n]*餐廳[^，,\n]*)/,
            /桃園市[^，,\n]+/
        ];
        
        for (const pattern of venuePatterns) {
            const venueMatch = message.match(pattern);
            if (venueMatch) {
                weddingInfo.venue = venueMatch[1].trim();
                break;
            }
        }
        
        // 解析風格
        const styleKeywords = ['簡約', '浪漫', '復古', '現代', '傳統', '中式', '歐式', '自然', '清新', '典雅', '奢華'];
        const styleMatch = message.match(new RegExp(`(${styleKeywords.join('|')})[^，,\n]*`, 'g'));
        if (styleMatch) {
            weddingInfo.style = styleMatch.join('、');
        }
        
        // 解析色調 - 更準確的匹配
        const colorPatterns = [
            /色調[：:]?\s*([^，,\n\*]+)/,
            /(粉色|藍色|綠色|紫色|金色|銀色|白色|黑色|紅色|黃色|橙色|香檳金|珊瑚粉|薰衣草紫)/g
        ];
        
        for (const pattern of colorPatterns) {
            const colorMatch = message.match(pattern);
            if (colorMatch) {
                if (Array.isArray(colorMatch)) {
                    weddingInfo.colorScheme = colorMatch.join('、');
                } else {
                    weddingInfo.colorScheme = colorMatch[1].trim();
                }
                break;
            }
        }
        
        // 解析新郎新娘姓名 - 改進的名字匹配
        const namePatterns = [
            /名字[：:]?\s*([^，,\n\*]+)/,
            /新郎[^：:]*[：:]?\s*([^\s，,\n\*]+).*新娘[^：:]*[：:]?\s*([^\s，,\n\*]+)/,
            /([^\s，,\n\*]+)\s*[和與&]\s*([^\s，,\n\*]+)/,
            /我們是\s*([^\s，,\n\*]+)\s*[和與&]?\s*([^\s，,\n\*]+)/
        ];
        
        for (const pattern of namePatterns) {
            const nameMatch = message.match(pattern);
            if (nameMatch) {
                if (pattern === namePatterns[0]) { // 名字：格式
                    const names = nameMatch[1].trim().split(/\s+/);
                    if (names.length >= 2) {
                        weddingInfo.groomName = names[0];
                        weddingInfo.brideName = names[1];
                    }
                } else if (pattern === namePatterns[1]) { // 新郎：XX 新娘：XX
                    weddingInfo.groomName = nameMatch[1].trim();
                    weddingInfo.brideName = nameMatch[2].trim();
                } else { // 其他格式
                    weddingInfo.groomName = nameMatch[1].trim();
                    weddingInfo.brideName = nameMatch[2].trim();
                }
                break;
            }
        }
        
        return weddingInfo;
    }

    // 檢查是否包含足夠的婚禮資訊來直接生成請帖
    hasEnoughWeddingInfo(message, formData) {
        const parsedInfo = this.parseWeddingInfoFromMessage(message);
        const currentInfo = formData;
        
        // 合併解析的資訊和現有資訊
        const hasDate = parsedInfo.weddingDate || currentInfo.basicInfo.fields.weddingDate.value;
        const hasVenue = parsedInfo.venue || currentInfo.basicInfo.fields.venue.value;
        const hasGroomName = parsedInfo.groomName || currentInfo.basicInfo.fields.groomName.value;
        const hasBrideName = parsedInfo.brideName || currentInfo.basicInfo.fields.brideName.value;
        
        console.log('🔍 檢查婚禮資訊完整性:', {
            hasDate: !!hasDate,
            hasVenue: !!hasVenue, 
            hasGroomName: !!hasGroomName,
            hasBrideName: !!hasBrideName,
            parsedInfo
        });
        
        // 至少需要有姓名和（日期或地點）
        const hasBasicInfo = hasGroomName && hasBrideName && (hasDate || hasVenue);
        
        return hasBasicInfo;
    }

    // 建構給 Gemini 的明確指示
    buildGeminiInstruction(parsedInfo, formData, shouldGenerate) {
        if (!shouldGenerate) {
            return "請根據用戶的問題給出友善的建議和協助。";
        }
        
        const weddingData = this.mergeWeddingData(parsedInfo, formData);
        
        return `請根據以下具體的婚禮資訊，直接生成一份個人化的婚禮請帖文案，不要再詢問任何額外資訊：

婚禮資訊：
- 新郎：${weddingData.groomName || '[新郎姓名]'}
- 新娘：${weddingData.brideName || '[新娘姓名]'}
- 日期：${weddingData.weddingDate || '[日期]'}
- 時間：${weddingData.weddingTime || '[時間]'}
- 地點：${weddingData.venue || '[地點]'}
- 風格：${weddingData.style || '溫馨'}
- 色調：${weddingData.colorScheme || '典雅'}

請生成：
1. 溫馨的邀請開場
2. 包含完整婚禮資訊
3. 表達對賓客的感謝和期待
4. 優雅的結尾和署名

文案風格要${weddingData.style || '溫馨'}，體現${weddingData.colorScheme || '典雅'}的特色，讓人感受到新人的真誠邀請。`;
    }

    // 合併婚禮資料
    mergeWeddingData(parsedInfo, formData) {
        return {
            groomName: parsedInfo.groomName || formData.basicInfo.fields.groomName.value,
            brideName: parsedInfo.brideName || formData.basicInfo.fields.brideName.value,
            weddingDate: parsedInfo.weddingDate || formData.basicInfo.fields.weddingDate.value,
            weddingTime: parsedInfo.weddingTime || formData.basicInfo.fields.weddingTime.value,
            venue: parsedInfo.venue || formData.basicInfo.fields.venue.value,
            style: parsedInfo.style || formData.designPrefs.fields.style.value,
            colorScheme: parsedInfo.colorScheme || formData.designPrefs.fields.colorScheme.value,
            mood: formData.designPrefs.fields.mood.value,
            backgroundStyle: formData.designPrefs.fields.backgroundStyle.value
        };
    }

    // 發送到 n8n 工作流程進行完整處理
    async sendToN8nWorkflow(userMessage) {
        console.log('🔄 發送到 n8n 工作流程進行處理:', userMessage);
        
        if (this.isProcessing) {
            this.showNotification('系統正在處理中，請稍候...', 'warning');
            return;
        }

        const formData = this.getCurrentFormData();
        
        // 解析用戶訊息中的婚禮資訊
        const parsedInfo = this.parseWeddingInfoFromMessage(userMessage);
        
        // 自動更新表單數據
        if (parsedInfo.weddingDate) this.updateFormData('basicInfo', 'weddingDate', parsedInfo.weddingDate);
        if (parsedInfo.venue) this.updateFormData('basicInfo', 'venue', parsedInfo.venue);
        if (parsedInfo.style) this.updateFormData('designPrefs', 'style', parsedInfo.style);
        if (parsedInfo.colorScheme) this.updateFormData('designPrefs', 'colorScheme', parsedInfo.colorScheme);
        if (parsedInfo.groomName) this.updateFormData('basicInfo', 'groomName', parsedInfo.groomName);
        if (parsedInfo.brideName) this.updateFormData('basicInfo', 'brideName', parsedInfo.brideName);
        
        // 更新後重新獲取表單數據
        const updatedFormData = this.getCurrentFormData();
        
        // 檢查是否有足夠資訊直接生成請帖
        const shouldGenerate = this.hasEnoughWeddingInfo(userMessage, updatedFormData) || 
                              userMessage.includes('生成') || 
                              userMessage.includes('設計') ||
                              userMessage.includes('請帖');

        // 檢查 Email 設定
        const recipientEmail = updatedFormData.contactInfo.fields.recipientEmail.value;
        if (!recipientEmail && shouldGenerate) {
            // 設定預設 Email 提示用戶
            this.addMessage({ 
                type: 'ai', 
                content: '我已經收到您的婚禮資訊！請先設定接收信箱，我就可以立即為您生成個人化請帖。' 
            });
            this.showEmailModal('請先設定接收信箱才能生成請帖');
            return;
        }

        this.isProcessing = true;
        this.showProcessingStatus(true, '正在生成您的專屬請帖...');
        
        // 顯示 AI 處理中訊息
        const loadingMsg = { 
            type: 'ai', 
            content: `🎨 正在為您量身定製請帖<span class="loading-dots"></span>\n\n📝 Gemini 正在根據您的資訊生成文案...\n🖼️ Hugging Face 正在生成${parsedInfo.colorScheme || '精美'}背景圖片...\n📧 準備發送到 ${recipientEmail || '您的信箱'}...` 
        };
        this.addMessage(loadingMsg);

        try {
            const currentChat = this.chats[this.currentChatId];
            
            // 構建發送到 n8n 的完整數據
            const weddingData = this.mergeWeddingData(parsedInfo, updatedFormData);
            
            const requestBody = {
                action: 'generate_invitation', // 明確指示要生成請帖
                chatId: this.currentChatId,
                message: userMessage,
                
                // 合併後的完整婚禮資訊
                weddingInfo: {
                    groomName: weddingData.groomName,
                    brideName: weddingData.brideName,
                    weddingDate: weddingData.weddingDate,
                    weddingTime: weddingData.weddingTime,
                    venue: weddingData.venue,
                    address: updatedFormData.basicInfo.fields.address.value
                },
                
                // 個人化故事
                stories: {
                    loveStory: updatedFormData.personalStory.fields.loveStory.value,
                    guestStory: updatedFormData.personalStory.fields.guestStory.value,
                    specialFeatures: updatedFormData.personalStory.fields.specialFeatures.value
                },
                
                // 設計偏好
                designPrefs: {
                    colorScheme: weddingData.colorScheme,
                    style: weddingData.style,
                    mood: weddingData.mood,
                    backgroundStyle: weddingData.backgroundStyle
                },
                
                // 聯絡資訊
                contactInfo: {
                    recipientEmail: recipientEmail,
                    recipientName: updatedFormData.contactInfo.fields.recipientName.value
                },
                
                // 聊天歷史（用於上下文）
                chatHistory: currentChat.messages.slice(0, -1),
                
                // 解析的原始資訊
                parsedFromMessage: parsedInfo,
                
                // 明確的指示標記
                shouldGenerate: shouldGenerate,
                generateImage: true,
                sendEmail: shouldGenerate,
                
                // 給 Gemini 的詳細指示
                geminiInstruction: this.buildGeminiInstruction(parsedInfo, updatedFormData, shouldGenerate),
                
                // 強調不要詢問，直接生成
                forceGenerate: shouldGenerate,
                
                // 提供給圖片生成的描述
                imagePrompt: `${weddingData.style || '溫馨'} ${weddingData.colorScheme || '典雅'} 婚禮請帖背景，適合 ${weddingData.groomName || '新郎'} 和 ${weddingData.brideName || '新娘'} 的婚禮`
            };

            console.log('📤 發送到 n8n 工作流程:', requestBody);

            const response = await fetch(CONFIG.N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody),
                signal: AbortSignal.timeout(60000) // 增加超時時間，因為 AI 處理需要更多時間
            });

            // 移除載入訊息
            this.chats[this.currentChatId].messages.pop();
            this.renderMessages();

            if (!response.ok) {
                throw new Error(`n8n 工作流程錯誤: ${response.status}`);
            }

            const result = await response.json();
            console.log('📥 n8n 工作流程回應:', result);

            // 處理成功回應
            this.handleN8nResponse(result);

        } catch (error) {
            console.error('❌ n8n 工作流程處理失敗:', error);
            
            // 移除載入訊息
            this.chats[this.currentChatId].messages.pop();
            this.renderMessages();

            let errorMessage = '🔧 處理失敗，請稍後再試！\n\n';
            
            if (error.name === 'AbortError') {
                errorMessage += '⏰ 處理超時，請檢查網絡連接。';
            } else if (error.message.includes('404')) {
                errorMessage += '❓ n8n 工作流程未啟動，請檢查 n8n 設定。';
            } else {
                errorMessage += `錯誤詳情：${error.message}`;
            }
            
            errorMessage += '\n\n💡 您可以：\n• 檢查 n8n 工作流程是否正常運行\n• 確認 Gemini API 和 Hugging Face 設定\n• 開啟展示模式體驗功能';

            this.addMessage({ type: 'ai', content: errorMessage });
            this.updateConnectionStatus('error', 'n8n 處理失敗');

        } finally {
            this.isProcessing = false;
            this.showProcessingStatus(false);
        }
    }

    // 處理 n8n 工作流程的回應
    handleN8nResponse(result) {
        console.log('📨 處理 n8n 回應數據:', result);

        let responseContent = '';
        let hasActions = false;
        let actions = [];
        let imageData = null;

        // 處理 Gemini 生成的文案
        if (result.gemini_response || result.reply) {
            responseContent += `🎨 **設計方案已完成！**\n\n`;
            responseContent += `📝 **AI 生成的文案：**\n${result.gemini_response || result.reply}\n\n`;
        }

        // 處理生成的圖片
        if (result.generated_image_url) {
            responseContent += `🖼️ **背景圖片已生成：**\n![AI生成的背景圖片](${result.generated_image_url})\n\n`;
            imageData = {
                imageUrl: result.generated_image_url,
                prompt: result.image_prompt || '根據您的設計偏好生成',
                model: 'Hugging Face'
            };
        }

        // 處理 Email 發送狀態
        if (result.email_sent) {
            responseContent += `📧 **Email 已發送！**\n已將完整設計方案發送到：${result.recipient_email}\n\n`;
            this.showNotification(`設計方案已發送到 ${result.recipient_email}！`, 'success');
        }

        // 處理 PDF 生成
        if (result.pdf_url) {
            responseContent += `📄 **PDF 已生成：** [下載請帖PDF](${result.pdf_url})\n\n`;
        }

        // 添加使用統計
        if (result.tokens_used || result.processing_time) {
            responseContent += `📊 **處理統計：**\n`;
            if (result.tokens_used) responseContent += `• Token 使用：${result.tokens_used}\n`;
            if (result.processing_time) responseContent += `• 處理時間：${result.processing_time}秒\n`;
            if (result.model_used) responseContent += `• 使用模型：${result.model_used}\n`;
        }

        // 設定動作按鈕
        if (result.generated_image_url || result.gemini_response) {
            hasActions = true;
            actions = [
                { text: '重新生成', icon: 'ri-refresh-line', action: 'regenerate' },
                { text: '發送 Email', icon: 'ri-mail-send-line', action: 'send_email' },
                { text: '修改需求', icon: 'ri-edit-2-line', action: 'edit_form' }
            ];
        }

        // 創建回應訊息
        const aiMessage = {
            type: 'ai',
            content: responseContent,
            hasActions: hasActions,
            actions: actions,
            imageData: imageData,
            n8nResult: result
        };

        this.addMessage(aiMessage);
        this.updateConnectionStatus('connected', 'n8n 工作流程運行正常');
    }

    // 處理展示模式回應
    handleDemoResponse(userMessage) {
        // 解析用戶輸入中的婚禮資訊
        const parsedInfo = this.parseWeddingInfoFromMessage(userMessage);
        console.log('🎓 展示模式 - 解析到的資訊:', parsedInfo);
        
        // 自動更新表單數據
        if (parsedInfo.weddingDate) this.updateFormData('basicInfo', 'weddingDate', parsedInfo.weddingDate);
        if (parsedInfo.venue) this.updateFormData('basicInfo', 'venue', parsedInfo.venue);
        if (parsedInfo.style) this.updateFormData('designPrefs', 'style', parsedInfo.style);
        if (parsedInfo.colorScheme) this.updateFormData('designPrefs', 'colorScheme', parsedInfo.colorScheme);
        if (parsedInfo.groomName) this.updateFormData('basicInfo', 'groomName', parsedInfo.groomName);
        if (parsedInfo.brideName) this.updateFormData('basicInfo', 'brideName', parsedInfo.brideName);
        
        const formData = this.getCurrentFormData();
        const weddingData = this.mergeWeddingData(parsedInfo, formData);
        
        // 檢查是否有足夠資訊生成請帖
        const hasEnoughInfo = this.hasEnoughWeddingInfo(userMessage, formData);
        
        const loadingMsg = { 
            type: 'ai', 
            content: hasEnoughInfo ? 
                `🎓 展示模式 - 正在為 ${weddingData.groomName} & ${weddingData.brideName} 生成專屬請帖<span class="loading-dots"></span>` :
                '🎓 展示模式 - 正在處理您的請求<span class="loading-dots"></span>'
        };
        this.addMessage(loadingMsg);

        setTimeout(() => {
            this.chats[this.currentChatId].messages.pop();
            this.renderMessages();

            let response = '';
            
            if (hasEnoughInfo) {
                // 生成個人化請帖內容
                const groomName = weddingData.groomName;
                const brideName = weddingData.brideName;
                const venue = weddingData.venue;
                const date = weddingData.weddingDate ? new Date(weddingData.weddingDate).toLocaleDateString('zh-TW', {
                    year: 'numeric',
                    month: 'long', 
                    day: 'numeric'
                }) : '2025年7月19日';
                const time = weddingData.weddingTime || '下午3:00';
                const colorScheme = weddingData.colorScheme || '粉色';
                const style = weddingData.style || '簡約';
                
                response = `🎨 **專屬請帖設計完成！**\n\n`;
                response += `📝 **Gemini AI 生成的個人化文案：**\n\n`;
                response += `✨ **誠摯邀請** ✨\n\n`;
                response += `親愛的朋友們，\n\n`;
                response += `我們懷著無比喜悅的心情，邀請您來見證 **${groomName}** 與 **${brideName}** 的愛情結晶！\n\n`;
                response += `💕 在愛情的道路上，我們攜手走過了無數美好時光，如今即將在您的見證下，許下永恆的承諾。\n\n`;
                response += `📅 **婚禮資訊**\n`;
                response += `🗓️ 日期：${date}\n`;
                response += `🕐 時間：${time}\n`;
                response += `📍 地點：${venue}\n\n`;
                response += `您的到來將為我們的特別日子增添無限溫暖與歡樂。期待與您分享這份幸福！\n\n`;
                response += `此致\n敬禮\n\n`;
                response += `${groomName} & ${brideName}\n敬邀\n\n`;
                
                response += `🖼️ **Hugging Face 生成的${colorScheme}${style}風格背景：**\n`;
                response += `![${style}風格的${colorScheme}背景圖片](https://via.placeholder.com/800x600/FFB6C1/FFFFFF?text=${encodeURIComponent(groomName + ' ❤️ ' + brideName + '\n' + date)})\n\n`;
                
                response += `📧 **自動發送狀態：**\n✅ 已模擬發送個人化請帖到指定信箱\n\n`;
                response += `🎓 *展示模式 - 根據您的具體資訊生成*`;

                const aiMessage = {
                    type: 'ai',
                    content: response,
                    hasActions: true,
                    actions: [
                        { text: '重新生成', icon: 'ri-refresh-line', action: 'regenerate' },
                        { text: '發送 Email', icon: 'ri-mail-send-line', action: 'send_email' },
                        { text: '修改設計', icon: 'ri-edit-2-line', action: 'edit_form' }
                    ]
                };
                
                this.addMessage(aiMessage);
                this.showNotification(`🎓 展示模式：已為 ${groomName} & ${brideName} 生成${style}風格請帖！`, 'success');
            } else {
                // 引導用戶提供更多資訊
                response = `🎓 **展示模式回應**\n\n`;
                response += `感謝您的資訊！我已經記錄了：\n`;
                
                if (weddingData.groomName || weddingData.brideName) {
                    response += `👰🤵 新人：${weddingData.groomName || ''} ${weddingData.brideName || ''}\n`;
                }
                if (weddingData.weddingDate) {
                    response += `📅 日期：${weddingData.weddingDate}\n`;
                }
                if (weddingData.venue) {
                    response += `📍 地點：${weddingData.venue}\n`;
                }
                if (weddingData.colorScheme) {
                    response += `🎨 色調：${weddingData.colorScheme}\n`;
                }
                if (weddingData.style) {
                    response += `✨ 風格：${weddingData.style}\n`;
                }
                
                response += `\n💡 **請提供完整資訊以生成個人化請帖：**\n`;
                response += `例如：「我們是張小明和李小美，2025年12月25日下午2點在台北君悅酒店舉辦粉色浪漫風格的婚禮」\n\n`;
                response += `*展示模式 - 需要更多資訊來生成完整請帖*`;

                this.addMessage({ type: 'ai', content: response });
            }
        }, 2000);
    }

    // 處理用戶訊息
    async handleUserMessage(userMessage) {
        console.log('💬 處理用戶訊息:', userMessage);
        
        // 添加用戶訊息到聊天
        const userMsg = { type: 'user', content: userMessage };
        this.addMessage(userMsg);

        // 更新對話日期
        this.chats[this.currentChatId].date = new Date().toISOString().split('T')[0];
        this.renderChatHistory();

        // 解析並檢查是否包含婚禮資訊
        const formData = this.getCurrentFormData();
        const parsedInfo = this.parseWeddingInfoFromMessage(userMessage);
        const hasWeddingInfo = Object.keys(parsedInfo).length > 0;
        const hasEnoughInfo = this.hasEnoughWeddingInfo(userMessage, formData);
        
        console.log('🔍 訊息分析結果:', {
            parsedInfo,
            hasWeddingInfo,
            hasEnoughInfo,
            currentFormData: {
                groomName: formData.basicInfo.fields.groomName.value,
                brideName: formData.basicInfo.fields.brideName.value,
                venue: formData.basicInfo.fields.venue.value,
                date: formData.basicInfo.fields.weddingDate.value
            }
        });
        
        // 如果有婚禮資訊或足夠資訊，自動開始生成流程
        if (hasWeddingInfo || hasEnoughInfo || 
            userMessage.includes('生成') || 
            userMessage.includes('請帖') || 
            userMessage.includes('設計') ||
            userMessage.includes('發送')) {
            
            console.log('🎯 觸發請帖生成流程');
            
            // 根據模式處理
            if (this.demoMode) {
                this.handleDemoResponse(userMessage);
            } else {
                await this.sendToN8nWorkflow(userMessage);
            }
        } else {
            // 處理其他類型的訊息（一般對話、詢問等）
            console.log('💭 處理一般對話');
            
            if (this.demoMode) {
                // 展示模式的一般回應
                const loadingMsg = { 
                    type: 'ai', 
                    content: '🎓 展示模式 - 正在回應<span class="loading-dots"></span>' 
                };
                this.addMessage(loadingMsg);
                
                setTimeout(() => {
                    this.chats[this.currentChatId].messages.pop();
                    this.renderMessages();
                    
                    let response = `感謝您的詢問！我是婚禮請帖 AI 設計師。\n\n`;
                    response += `💡 **請提供以下資訊開始設計：**\n`;
                    response += `• 👰🤵 新郎新娘姓名\n`;
                    response += `• 📅 婚禮日期時間\n`;
                    response += `• 📍 婚禮地點\n`;
                    response += `• 🎨 喜歡的色彩風格\n\n`;
                    response += `例如：「我們是謝技敏和雯議卓，2025年7月19日在中原大學舉辦粉色簡約風格的婚禮」\n\n`;
                    response += `🎓 *展示模式 - 準備為您生成個人化請帖*`;
                    
                    this.addMessage({ type: 'ai', content: response });
                }, 1500);
            } else {
                await this.sendToN8nWorkflow(userMessage);
            }
        }
    }

    // 獲取當前表單數據
    getCurrentFormData() {
        return this.chats[this.currentChatId].formData;
    }

    // 更新表單數據
    updateFormData(section, field, value) {
        try {
            if (this.chats[this.currentChatId].formData[section] && 
                this.chats[this.currentChatId].formData[section].fields[field]) {
                this.chats[this.currentChatId].formData[section].fields[field].value = value;
            }
        } catch (error) {
            console.error('更新表單數據失敗:', error);
        }
    }

    // 渲染完整表單
    renderForm() {
        try {
            const container = document.getElementById('formContainer');
            if (!container) return;

            const formData = this.getCurrentFormData();
            let formHTML = '';

            Object.entries(formData).forEach(([sectionKey, section]) => {
                formHTML += `
                    <div class="form-section">
                        <h3 class="section-title">
                            <i class="${section.icon}"></i>
                            ${section.title}
                        </h3>
                        <div class="fields-grid">
                `;

                Object.entries(section.fields).forEach(([fieldKey, field]) => {
                    const fieldId = `${sectionKey}_${fieldKey}`;
                    const isRequired = field.required ? 'required' : '';
                    const placeholder = field.placeholder || '';

                    switch (field.type) {
                        case 'textarea':
                            formHTML += `
                                <div class="form-field">
                                    <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
                                    <textarea 
                                        id="${fieldId}" 
                                        rows="${field.rows || 3}"
                                        placeholder="${placeholder}"
                                        ${isRequired}
                                        onchange="app.updateFormData('${sectionKey}', '${fieldKey}', this.value)"
                                    >${field.value}</textarea>
                                </div>
                            `;
                            break;
                            
                        case 'select':
                            formHTML += `
                                <div class="form-field">
                                    <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
                                    <select 
                                        id="${fieldId}" 
                                        ${isRequired}
                                        onchange="app.updateFormData('${sectionKey}', '${fieldKey}', this.value)"
                                    >
                                        <option value="">請選擇...</option>
                                        ${field.options.map(option => 
                                            `<option value="${option}" ${field.value === option ? 'selected' : ''}>${option}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                            `;
                            break;
                            
                        default:
                            formHTML += `
                                <div class="form-field">
                                    <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
                                    <input 
                                        type="${field.type}" 
                                        id="${fieldId}" 
                                        value="${field.value}"
                                        placeholder="${placeholder}"
                                        ${isRequired}
                                        onchange="app.updateFormData('${sectionKey}', '${fieldKey}', this.value)"
                                    />
                                </div>
                            `;
                    }
                });

                formHTML += `
                        </div>
                    </div>
                `;
            });

            container.innerHTML = formHTML;
        } catch (error) {
            console.error('渲染表單失敗:', error);
        }
    }

    // 處理訊息動作
    handleMessageAction(action) {
        try {
            switch (action) {
                case 'regenerate':
                    this.handleUserMessage('請重新生成設計方案');
                    break;
                case 'send_email':
                    this.handleUserMessage('請將設計方案發送到我的信箱');
                    break;
                case 'edit_form':
                    document.getElementById('infoButton')?.click();
                    break;
                case 'regenerate_image':
                    this.handleUserMessage('請重新生成背景圖片');
                    break;
                case 'generate_pdf':
                    this.handleUserMessage('請生成PDF檔案');
                    break;
            }
        } catch (error) {
            console.error('處理訊息動作失敗:', action, error);
        }
    }

    // 切換展示模式
    toggleDemoMode() {
        try {
            this.demoMode = !this.demoMode;
            const button = document.getElementById('demoModeButton');
            
            if (!button) return;
            
            if (this.demoMode) {
                button.innerHTML = '<i class="ri-stop-line mr-1"></i>退出展示';
                button.classList.add('pulse');
                this.showNotification('🎓 展示模式啟動！系統將模擬 n8n 工作流程回應。', 'info');
            } else {
                button.innerHTML = '<i class="ri-presentation-line mr-1"></i>展示';
                button.classList.remove('pulse');
                this.showNotification('展示模式已關閉，切換到實際 n8n 工作流程。', 'info');
            }
        } catch (error) {
            console.error('切換展示模式失敗:', error);
        }
    }

    // 工具函數
    updateConnectionStatus(status, message) {
        try {
            const statusElement = document.getElementById('connectionStatus');
            if (!statusElement) return;
            
            statusElement.className = `status-indicator ${status}`;
            
            const icons = {
                connected: 'ri-wifi-line',
                processing: 'ri-wifi-off-line', 
                error: 'ri-error-warning-line'
            };
            
            statusElement.innerHTML = `
                <i class="${icons[status]}"></i>
                <span>${message}</span>
            `;
        } catch (error) {
            console.warn('更新連接狀態失敗:', error);
        }
    }

    updateServiceStatus(elementId, className, text) {
        try {
            const element = document.getElementById(elementId);
            if (element) {
                element.className = className;
                element.textContent = text;
            }
        } catch (error) {
            console.warn('更新服務狀態失敗:', elementId, error);
        }
    }

    showProcessingStatus(show, message = '處理中') {
        try {
            const statusElement = document.getElementById('processingStatus');
            if (!statusElement) return;
            
            if (show) {
                statusElement.innerHTML = `<span class="loading-dots">${message}</span>`;
                statusElement.classList.remove('hidden');
            } else {
                statusElement.classList.add('hidden');
            }
        } catch (error) {
            console.error('顯示處理狀態失敗:', error);
        }
    }

    showNotification(message, type = 'info') {
        try {
            const notification = document.createElement('div');
            notification.className = `notification notification-${type}`;
            notification.innerHTML = `
                <div class="notification-content">
                    <i class="ri-information-line"></i>
                    <span>${message}</span>
                    <button onclick="this.parentElement.parentElement.remove()">
                        <i class="ri-close-line"></i>
                    </button>
                </div>
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 5000);
        } catch (error) {
            console.error('顯示通知失敗:', error);
        }
    }

    showErrorMessage(message) {
        const container = document.getElementById('chatContainer');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="ri-error-warning-line text-4xl text-red-500 mb-4"></i>
                    <h3 class="text-lg font-medium text-dark mb-2">系統錯誤</h3>
                    <p class="text-muted mb-4">${message}</p>
                    <button onclick="location.reload()" class="action-button">
                        <i class="ri-refresh-line mr-1"></i>重新載入
                    </button>
                </div>
            `;
        }
    }

    // 其他核心功能方法（聊天、UI等）
    renderChatHistory() {
        try {
            const container = document.getElementById('chatHistory');
            if (!container) return;
            
            const chatEntries = Object.entries(this.chats).sort((a, b) => new Date(b[1].date) - new Date(a[1].date));
            
            container.innerHTML = chatEntries.map(([chatId, chat]) => 
                `<button class="w-full text-left px-3 py-2 rounded-md ${chatId === this.currentChatId ? 'bg-primary/10 text-dark font-medium' : 'hover:bg-gray-50 text-dark'} transition-colors" 
                        onclick="app.switchChat('${chatId}')">
                    <div class="flex items-center">
                        <i class="ri-palette-line mr-2 ${chatId === this.currentChatId ? 'text-primary' : 'text-muted'}"></i>
                        <span class="truncate">${chat.title}</span>
                    </div>
                    <div class="text-xs text-muted mt-1 pl-6">${chat.date} 更新</div>
                </button>`
            ).join('');
        } catch (error) {
            console.error('渲染聊天歷史失敗:', error);
        }
    }

    renderMessages() {
        try {
            const currentChat = this.chats[this.currentChatId];
            const container = document.getElementById('chatContainer');
            if (!container) return;
            
            container.innerHTML = currentChat.messages.map(msg => this.createMessageHTML(msg)).join('');
            this.updateChatTitle(currentChat.title);
            this.scrollToBottom();
        } catch (error) {
            console.error('渲染訊息失敗:', error);
        }
    }

    createMessageHTML(message) {
        try {
            const isAI = message.type === 'ai';
            const content = message.content.replace(/\n/g, '<br>');
            
            let actionsHTML = '';
            if (message.hasActions && message.actions) {
                actionsHTML = `
                    <div class="message-actions">
                        ${message.actions.map(action => 
                            `<button class="action-button" onclick="app.handleMessageAction('${action.action}')">
                                <i class="${action.icon} mr-1"></i>${action.text}
                            </button>`
                        ).join('')}
                    </div>
                `;
            }
            
            return `
                <div class="flex items-start gap-3 max-w-3xl mx-auto ${isAI ? '' : 'justify-end'}">
                    ${isAI ? `<div class="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                        <i class="ri-robot-line text-primary"></i>
                    </div>` : ''}
                    <div class="bg-${isAI ? 'white' : 'primary/10'} p-4 rounded-lg ${isAI ? 'rounded-tl-none chat-bubble-ai' : 'rounded-tr-none chat-bubble-user'} shadow-sm flex-1 ${message.hasActions ? 'message-with-actions' : ''}">
                        <p class="text-dark">${content}</p>
                        ${actionsHTML}
                    </div>
                    ${!isAI ? `<div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1">
                        <span class="text-white font-medium text-sm">您</span>
                    </div>` : ''}
                </div>
            `;
        } catch (error) {
            console.error('創建訊息 HTML 失敗:', error);
            return '<div class="text-red-500">訊息顯示錯誤</div>';
        }
    }

    addMessage(message) {
        try {
            const container = document.getElementById('chatContainer');
            if (!container) return;
            
            container.insertAdjacentHTML('beforeend', this.createMessageHTML(message));
            this.chats[this.currentChatId].messages.push(message);
            this.scrollToBottom();
        } catch (error) {
            console.error('添加訊息失敗:', error);
        }
    }

    scrollToBottom() {
        try {
            const container = document.getElementById('chatContainer');
            if (container) {
                setTimeout(() => {
                    container.scrollTop = container.scrollHeight;
                }, 100);
            }
        } catch (error) {
            console.error('滾動到底部失敗:', error);
        }
    }

    updateChatTitle(title) {
        try {
            const titleElement = document.getElementById('chatTitle');
            if (titleElement) titleElement.textContent = title;
        } catch (error) {
            console.error('更新聊天標題失敗:', error);
        }
    }

    switchChat(chatId) {
        try {
            if (this.chats[chatId]) {
                this.currentChatId = chatId;
                this.renderChatHistory();
                this.renderMessages();
            }
        } catch (error) {
            console.error('切換聊天失敗:', error);
        }
    }

    createNewChat() {
        try {
            const timestamp = Date.now();
            const newChatId = `chat-${timestamp}`;
            const today = new Date().toISOString().split('T')[0];
            const chatCount = Object.keys(this.chats).length + 1;
            
            this.chats[newChatId] = {
                title: `新設計專案 ${chatCount}`,
                date: today,
                formData: JSON.parse(JSON.stringify(INVITATION_FORM_TEMPLATE)),
                messages: [
                    {
                        type: 'ai',
                        content: '歡迎開始新的請帖設計專案！🎨\n\n請直接告訴我您的婚禮資訊：\n• 👰🤵 新郎新娘姓名\n• 📅 婚禮日期時間\n• 📍 婚禮地點\n• 🎨 喜歡的色彩風格\n• 💕 愛情故事\n\n例如：「我們是張小明和李小美，想要在2025年12月25日在台北君悅酒店舉辦粉色浪漫風格的婚禮」\n\n我會使用 Gemini AI 生成個人化文案，並用 Hugging Face 創造獨特的背景圖片！'
                    }
                ]
            };
            
            this.switchChat(newChatId);
        } catch (error) {
            console.error('創建新聊天失敗:', error);
        }
    }

    // Email 模態框功能
    showEmailModal(title = 'Email 設定') {
        try {
            const modal = document.getElementById('emailModal');
            const input = document.getElementById('emailInput');
            const error = document.getElementById('emailError');
            
            if (!modal || !input || !error) {
                console.error('Email modal 元素未找到');
                return;
            }
            
            const currentEmail = this.getCurrentFormData().contactInfo.fields.recipientEmail.value;
            input.value = currentEmail;
            error.classList.add('hidden');
            modal.classList.remove('hidden');
            input.focus();
        } catch (error) {
            console.error('顯示 Email modal 失敗:', error);
        }
    }

    hideEmailModal() {
        try {
            document.getElementById('emailModal')?.classList.add('hidden');
        } catch (error) {
            console.error('隱藏 Email modal 失敗:', error);
        }
    }

    saveEmail() {
        try {
            const input = document.getElementById('emailInput');
            const error = document.getElementById('emailError');
            const email = input?.value?.trim() || '';

            if (!input || !error) return;

            if (!email) {
                error.textContent = '請輸入Email地址';
                error.classList.remove('hidden');
                return;
            }

            if (!this.validateEmail(email)) {
                error.textContent = '請輸入有效的Email地址';
                error.classList.remove('hidden');
                return;
            }

            this.updateFormData('contactInfo', 'recipientEmail', email);
            this.hideEmailModal();
            this.showNotification(`接收信箱已設定為：${email}`, 'success');
        } catch (error) {
            console.error('保存 Email 失敗:', error);
        }
    }

    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    // 保存表單並關閉模態框
    async handleSave() {
        try {
            this.showNotification('設計需求已保存！', 'success');
            this.closeModal();
        } catch (error) {
            console.error('保存失敗:', error);
        }
    }

    closeModal() {
        try {
            const modal = document.getElementById('infoModal');
            if (modal) {
                modal.classList.add('hidden');
                document.body.style.overflow = '';
            }
        } catch (error) {
            console.error('關閉模態框失敗:', error);
        }
    }

    // 設定事件監聽器
    setupEventListeners() {
        console.log('📱 設定事件監聽器...');
        
        try {
            // 安全的事件綁定
            const safeAddEventListener = (id, event, handler) => {
                const element = document.getElementById(id);
                if (element) {
                    element.addEventListener(event, handler);
                    console.log(`✅ 事件監聽器已設定: ${id}`);
                } else {
                    console.warn(`⚠️ 元素未找到: ${id}`);
                }
            };

            // Email 設定
            safeAddEventListener('emailSettingsButton', 'click', () => {
                this.showEmailModal();
            });

            safeAddEventListener('cancelEmailButton', 'click', () => {
                this.hideEmailModal();
            });

            safeAddEventListener('saveEmailButton', 'click', () => {
                this.saveEmail();
            });

            // 展示模式
            safeAddEventListener('demoModeButton', 'click', () => {
                this.toggleDemoMode();
            });

            // 新對話按鈕
            safeAddEventListener('newChatButton', 'click', () => {
                this.createNewChat();
            });

            // 模態框控制
            const modal = document.getElementById('infoModal');
            if (modal) {
                safeAddEventListener('infoButton', 'click', () => {
                    this.renderForm();
                    modal.classList.remove('hidden');
                    document.body.style.overflow = 'hidden';
                });

                const closeModal = () => {
                    modal.classList.add('hidden');
                    document.body.style.overflow = '';
                };

                safeAddEventListener('closeModal', 'click', closeModal);
                safeAddEventListener('cancelButton', 'click', closeModal);
                
                modal.addEventListener('click', (e) => {
                    if (e.target === modal) closeModal();
                });
            }

            // 聊天功能
            const sendMessage = () => {
                try {
                    const input = document.getElementById('messageInput');
                    if (!input) return;
                    
                    const message = input.value.trim();
                    if (!message) return;

                    input.value = '';
                    input.style.height = 'auto';
                    
                    this.handleUserMessage(message);
                } catch (error) {
                    console.error('發送訊息失敗:', error);
                }
            };

            safeAddEventListener('sendButton', 'click', sendMessage);
            
            const messageInput = document.getElementById('messageInput');
            if (messageInput) {
                messageInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                    }
                });

                messageInput.addEventListener('input', function() {
                    this.style.height = 'auto';
                    this.style.height = Math.min(this.scrollHeight, 200) + 'px';
                });
            }

            // 保存按鈕
            safeAddEventListener('saveButton', 'click', () => {
                this.handleSave();
            });

            console.log('✅ 所有事件監聽器設定完成');
            
        } catch (error) {
            console.error('❌ 設定事件監聽器失敗:', error);
        }
    }
}

// 全域除錯功能
window.debugApp = function() {
    console.log('🔍 應用程式除錯資訊:');
    console.log('- n8n Webhook URL:', CONFIG.N8N_WEBHOOK_URL);
    console.log('- 當前聊天ID:', app?.currentChatId);
    console.log('- 展示模式:', app?.demoMode);
    console.log('- 處理中狀態:', app?.isProcessing);
    console.log('- 當前表單數據:', app?.getCurrentFormData());
};

// 測試解析功能
window.testParsing = function(message) {
    if (!app) {
        console.log('App 未初始化');
        return;
    }
    
    const testMessage = message || "婚禮日期和時間：2025年7月19日下午3:00，婚禮地點：桃園市中壢區中北路200號(中原大學)，新郎新娘的名字：謝技敏 雯議卓，色調：粉色，風格：簡約";
    
    console.log('🧪 測試解析訊息:', testMessage);
    
    const parsedInfo = app.parseWeddingInfoFromMessage(testMessage);
    console.log('📋 解析結果:', parsedInfo);
    
    const formData = app.getCurrentFormData();
    const hasEnough = app.hasEnoughWeddingInfo(testMessage, formData);
    console.log('✅ 是否有足夠資訊:', hasEnough);
    
    const mergedData = app.mergeWeddingData(parsedInfo, formData);
    console.log('🔗 合併後的數據:', mergedData);
    
    const instruction = app.buildGeminiInstruction(parsedInfo, formData, hasEnough);
    console.log('📝 Gemini 指示:', instruction);
};

// 快速測試功能
window.quickTest = function() {
    if (!app) {
        console.log('App 未初始化');
        return;
    }
    
    console.log('🚀 執行快速測試...');
    
    // 啟動展示模式
    if (!app.demoMode) {
        app.toggleDemoMode();
    }
    
    // 模擬用戶輸入之前的資訊
    const testMessage = "婚禮日期和時間：2025年7月19日下午3:00，婚禮地點：桃園市中壢區中北路200號(中原大學)，新郎新娘的名字：謝技敏 雯議卓，色調：粉色，風格：簡約";
    
    setTimeout(() => {
        app.handleUserMessage(testMessage);
    }, 1000);
};

// 初始化應用程式
let app;
document.addEventListener('DOMContentLoaded', () => {
    console.log('📄 DOM 載入完成，開始初始化婚禮請帖 AI 系統...');
    
    try {
        app = new WeddingInvitationAI();
        window.app = app;
        
        console.log('🌍 全域變數 app 已設定');
        console.log('💡 除錯提示：在控制台執行 debugApp() 查看除錯資訊');
        
    } catch (error) {
        console.error('❌ 系統初始化失敗:', error);
        
        const container = document.getElementById('chatContainer');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="ri-error-warning-line text-4xl text-red-500 mb-4"></i>
                    <h3 class="text-lg font-medium text-dark mb-2">系統載入失敗</h3>
                    <p class="text-muted mb-4">${error.message}</p>
                    <button onclick="location.reload()" class="action-button">
                        <i class="ri-refresh-line mr-1"></i>重新載入
                    </button>
                </div>
            `;
        }
    }
});

console.log('✅ 婚禮請帖 AI 設計系統載入完成');