import nbformat as nbf

# Notebook content (correct version)
notebook_content = """
# Diabètes - Machine Learning avec Visualisation Dark Style ✨🖤

## 1. Importation des librairies
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

from sklearn.model_selection import train_test_split, GridSearchCV, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.svm import SVC
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, roc_auc_score, roc_curve

# Style sombre magnifique
plt.style.use('dark_background')
sns.set_style('darkgrid')

## 2. Chargement du dataset
df = pd.read_csv('diabetes.csv')
df.head()

## 3. Analyse exploratoire rapide
df.describe()

## 4. Remplacement des zéros incohérents
cols_with_zero = ['Glucose', 'BloodPressure', 'SkinThickness', 'Insulin', 'BMI']
for col in cols_with_zero:
    df[col] = df[col].replace(0, np.nan)
    df[col].fillna(df[col].median(), inplace=True)

## 5. Split Train/Test
X = df.drop('Outcome', axis=1)
y = df['Outcome']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

## 6. Normalisation
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

## 7. Modélisation
models = {
    'Logistic Regression': LogisticRegression(max_iter=1000),
    'Random Forest': RandomForestClassifier(),
    'SVM': SVC(probability=True),
    'KNN': KNeighborsClassifier()
}

results = {}

for name, model in models.items():
    model.fit(X_train, y_train)
    preds = model.predict(X_test)
    probas = model.predict_proba(X_test)[:,1]
    
    acc = accuracy_score(y_test, preds)
    roc = roc_auc_score(y_test, probas)
    
    results[name] = {'Accuracy': acc, 'ROC_AUC': roc}

results_df = pd.DataFrame(results).T
results_df.sort_values(by='ROC_AUC', ascending=False)

## 8. Visualisation : Matrice de confusion
best_model_name = results_df.index[0]
best_model = models[best_model_name]

y_pred = best_model.predict(X_test)
cm = confusion_matrix(y_test, y_pred)

plt.figure(figsize=(8,6))
sns.heatmap(cm, annot=True, fmt='d', cmap='viridis')
plt.title(f'Matrice de confusion - {best_model_name}')
plt.xlabel('Prédit')
plt.ylabel('Réel')
plt.show()

## 9. Visualisation : ROC Curve
y_probs = best_model.predict_proba(X_test)[:,1]
fpr, tpr, thresholds = roc_curve(y_test, y_probs)

plt.figure(figsize=(8,6))
plt.plot(fpr, tpr, color='cyan')
plt.plot([0,1], [0,1], linestyle='--', color='gray')
plt.title(f'Courbe ROC - {best_model_name}')
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.grid(True)
plt.show()

## 10. Conclusion
print(f"Modèle gagnant : {best_model_name}")
results_df
"""

# Create the notebook object
nb = nbf.v4.new_notebook()
nb['cells'] = [nbf.v4.new_code_cell(notebook_content)]

# Save the notebook
path = 'diabetes_dark_style_notebook.ipynb'
with open(path, 'w', encoding='utf-8') as f:
    nbf.write(nb, f)

path

