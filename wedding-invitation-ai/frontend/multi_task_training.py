# multi_task_training.py

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.multioutput import MultiOutputRegressor
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier

# 讀取假資料
df = pd.read_csv('wedding_fake_data.csv')

# 特徵與回歸標籤
X = df[['guest_count', 'total_budget']].values
y_reg = df[['catering_cost', 'decoration_cost', 'photography_cost',
            'invitation_cost', 'favor_cost', 'venue_rental_cost']].values

# 分類標籤
le = LabelEncoder().fit(df['venue_type'])
y_clf = le.transform(df['venue_type'])

# 切分訓練／驗證集
X_train, X_val, y_reg_train, y_reg_val, y_clf_train, y_clf_val = train_test_split(
    X, y_reg, y_clf, test_size=0.2, random_state=42
)

# 標準化
sc = StandardScaler().fit(X_train)
X_train_s = sc.transform(X_train)
X_val_s = sc.transform(X_val)

class MultiTaskModel:
    def __init__(self):
        self.regressor = MultiOutputRegressor(RandomForestRegressor(n_estimators=50, random_state=42))
        self.classifier = RandomForestClassifier(n_estimators=50, random_state=42)

    def fit(self, X, y_reg, y_clf):
        self.regressor.fit(X, y_reg)
        self.classifier.fit(X, y_clf)

    def predict(self, X):
        reg_preds = self.regressor.predict(X)
        clf_preds = self.classifier.predict(X)
        return reg_preds, clf_preds

if __name__ == "__main__":
    model = MultiTaskModel()
    model.fit(X_train_s, y_reg_train, y_clf_train)
    print("模型訓練完成！")
    # 範例預測
    reg_preds, clf_preds = model.predict(X_val_s[:5])
    print("前5筆回歸預測：", reg_preds)
    print("前5筆分類預測：", clf_preds)
