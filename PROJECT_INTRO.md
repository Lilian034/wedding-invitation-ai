# 婚禮請帖 AI 設計系統（Wedding Invitation AI）

## 📋 專案概述

開發了一套全方位的智能婚禮請帖生成系統，整合 Google Gemini AI 與 Hugging Face 圖像生成技術，為用戶提供個人化、自動化的婚禮請帖設計服務。系統採用 n8n 工作流自動化引擎，實現從文案生成、圖片設計到郵件發送的完整流程自動化。

**專案網址：** [GitHub Repository]
**開發時間：** 2024-2025
**專案性質：** 個人開發 / Full-Stack 專案

---

## 🛠️ 技術棧

### 前端技術
- **HTML5/CSS3/JavaScript (ES6+)**：構建響應式 Web 應用介面
- **Tailwind CSS**：快速開發現代化 UI 設計系統
- **Remix Icon**：高質量圖標庫整合

### 後端與 AI 服務
- **n8n Workflow Automation**：無代碼工作流編排引擎，處理複雜業務邏輯
- **Google Gemini AI API**：生成式 AI 文案創作
- **Hugging Face API**：AI 圖像生成服務
- **Python 3.9**：機器學習模型訓練與預測

### 機器學習技術
- **scikit-learn**：多任務學習模型
  - RandomForestRegressor：婚禮預算多維度回歸預測
  - RandomForestClassifier：場地類型分類
  - MultiOutputRegressor：同時預測多項成本指標

### 基礎設施
- **Docker & Docker Compose**：容器化部署
- **RESTful API**：前後端通訊架構
- **Webhook**：事件驅動架構

---

## ✨ 核心功能

### 1. AI 驅動的請帖生成
- **智能文案創作**：整合 Google Gemini AI，根據新人資訊、婚禮風格、賓客關係自動生成個人化請帖文案
- **AI 圖像生成**：透過 Hugging Face 模型，生成符合主題色調與風格的背景圖片
- **多風格支持**：提供簡約、浪漫、復古、現代、傳統、自然等 6 種設計風格
- **色彩客製化**：支持粉色、藍色、紫色、綠色、金色、白色等多種主色調選擇

### 2. 自動化工作流
- **n8n 流程編排**：設計完整的 Webhook → AI 處理 → 郵件發送自動化流程
- **即時狀態反饋**：前端即時顯示生成進度與系統連線狀態
- **錯誤處理機制**：完善的異常捕獲與用戶提示系統

### 3. 婚禮預算 AI 預測（機器學習模組）
- **多任務預測模型**：同時預測餐飲、佈置、攝影、請帖、小禮物、場地租賃等 6 項成本
- **場地分類推薦**：根據賓客數量與預算，推薦合適的場地類型
- **數據標準化處理**：使用 StandardScaler 提升模型預測準確性

### 4. 用戶體驗優化
- **響應式設計**：支持桌面與移動設備，提供側邊欄折疊功能
- **展示模式**：內建 Demo Mode，無需後端即可演示系統功能
- **快速測試**：一鍵填充範例數據，加速開發與測試流程

---

## 🎯 技術亮點

### 1. AI 技術整合
- 成功整合 **Google Gemini AI** 與 **Hugging Face**，實現文本生成與圖像生成的雙重 AI 能力
- 設計 Prompt Engineering 策略，確保生成內容符合中文語境與婚禮場景需求

### 2. 工作流自動化
- 利用 **n8n 開源平台**建構無代碼工作流，降低維護成本
- 實現 Webhook 觸發、條件分支、API 調用、郵件發送的複雜業務邏輯編排

### 3. 機器學習應用
- 訓練 **Multi-Task Learning** 模型，同時解決回歸與分類問題
- 使用 **RandomForest** 算法，處理非線性關係與多輸出預測
- 實現模型序列化（pickle），支持生產環境快速載入

### 4. 容器化部署
- 使用 **Docker Compose** 編排 n8n 與前端服務，確保環境一致性
- 配置健康檢查（healthcheck）機制，提升服務可靠性
- 設定 CORS 策略，解決跨域資源共享問題

### 5. 前端架構設計
- 採用 **面向對象設計**（WeddingInvitationAI Class），提升代碼可維護性
- 實現 **狀態管理機制**（isProcessing, demoMode），避免重複請求
- 設計 **通知系統**（Notification），提供多層級用戶反饋（success, error, warning, info）

---

## 💼 個人貢獻

### 全端開發
- 獨立完成前端介面設計與實現，包含響應式佈局、狀態管理、事件處理
- 設計並實現 RESTful API 整合方案，確保前後端數據流順暢

### AI 工程
- 研究並整合 Google Gemini AI API，設計適合婚禮場景的 Prompt 模板
- 整合 Hugging Face 圖像生成模型，實現風格化圖片自動生成

### 機器學習
- 設計婚禮預算預測特徵工程（guest_count, total_budget → 6 項成本預測）
- 訓練並優化 RandomForest 多任務模型，實現回歸與分類聯合預測

### DevOps
- 編寫 Docker Compose 配置文件，實現一鍵部署
- 配置 n8n 容器環境變數（CORS, Webhook, Log Level），優化系統性能

---

## 📊 專案成果

### 技術成就
- ✅ 成功整合 **3 種 AI 服務**（Gemini、Hugging Face、RandomForest ML Model）
- ✅ 實現 **端到端自動化流程**（用戶輸入 → AI 生成 → 郵件發送）
- ✅ 建構 **可擴展的工作流架構**（支持新增更多 AI 節點與業務邏輯）
- ✅ 達成 **容器化部署**，支持快速環境複製與擴展

### 系統特色
- 🎨 支持 **6 種設計風格** × **6 種色彩主題** = 36 種組合
- 🤖 使用 **生成式 AI** 創作個人化文案，提升用戶情感連結
- 📈 整合 **機器學習預測**，提供婚禮預算規劃建議
- 📧 支持 **自動郵件發送**，完成請帖生成到送達的閉環

### 學習收穫
- 深入理解 **生成式 AI API** 整合與 Prompt Engineering
- 掌握 **工作流自動化平台**（n8n）的設計模式
- 實踐 **Multi-Task Learning** 在實際業務場景的應用
- 熟悉 **Docker 容器化部署**流程與最佳實踐

---

## 🚀 未來規劃

- [ ] 整合 **PDF 生成服務**，支持請帖下載功能
- [ ] 引入 **用戶認證系統**，支持請帖歷史記錄管理
- [ ] 擴展 **多語言支持**（英文、日文婚禮請帖）
- [ ] 優化 **AI 模型性能**，降低生成時間與成本
- [ ] 加入 **A/B Testing** 機制，追蹤不同設計風格的用戶偏好

---

## 📝 技術關鍵字

`JavaScript` `Python` `AI Integration` `Google Gemini AI` `Hugging Face` `Machine Learning` `scikit-learn` `Multi-Task Learning` `n8n Workflow Automation` `Docker` `RESTful API` `Responsive Web Design` `Tailwind CSS` `RandomForest` `Feature Engineering` `Prompt Engineering`

---

**聯絡方式：** [您的 Email]
**GitHub：** [您的 GitHub]
**作品集：** [您的作品集網站]
