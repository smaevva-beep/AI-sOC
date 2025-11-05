# AI-SOC Analyst Platform

Полнофункциональная платформа Security Operations Center (SOC) с AI-анализом инцидентов, автоматической генерацией playbook'ов и системой приоритизации угроз.

## 🚀 Функции MVP

### ✅ Реализованные возможности:

1. **Dashboard с визуализацией**
   - Метрики реального времени (критические инциденты, MTTR, открытые случаи)
   - Графики распределения по severity
   - Лента активности
   - Quick actions

2. **AI-Анализ инцидентов (NLP/LLM)**
   - Автоматический анализ с использованием OpenAI GPT-4o-mini
   - Детальная оценка угроз
   - Анализ векторов атак
   - Оценка бизнес-импакта
   - MITRE ATT&CK mapping (tactics & techniques)
   - Рекомендации по расследованию

3. **Автогенерация Playbook'ов**
   - AI-генерация пошаговых инструкций по реагированию
   - Фазы: Contain, Investigate, Eradicate, Recover
   - Конкретные команды и скрипты
   - Оценка времени выполнения
   - Уровень уверенности (confidence score)
   - Prerequisites для выполнения

4. **Система приоритизации (Risk Scoring)**
   - Risk score для каждого инцидента (1-10)
   - Priority level с учетом критичности активов
   - Автоматическая сортировка по приоритету

5. **Интерфейс для SOC Аналитиков**
   - **Tier-1 Analyst**: Triage interface с quick actions
   - **Tier-2/3 Analyst**: Детальное расследование с AI-помощником
   - Фильтры по severity, status
   - Быстрые действия: Escalate, Resolve, False Positive
   - Timeline событий
   - Indicators of Compromise (IOCs)
   - Affected Assets tracking

6. **Имитация Log Ingestion**
   - 8 реалистичных security incidents (mock data)
   - Различные типы атак:
     * Ransomware
     * Phishing
     * Data Exfiltration
     * Brute Force
     * PowerShell Attacks
     * SQL Injection
     * Insider Threats
     * DDoS
   - Полные метаданные (IOCs, affected assets, MITRE mapping)

## 🛠 Технологический стек

### Backend:
- **FastAPI** (Python) - REST API
- **MongoDB** - База данных инцидентов
- **Emergent LLM Key** - Универсальный ключ для OpenAI/Claude/Gemini
- **Motor** - Async MongoDB driver

### Frontend:
- **React 18** - UI фреймворк
- **Tailwind CSS** - Стилизация
- **Recharts** - Визуализация данных
- **Axios** - HTTP клиент

### AI/ML Integration:
- **OpenAI GPT-4o-mini** - NLP анализ и генерация playbook'ов
- **Emergent Integrations** - Unified LLM interface

## 📊 Архитектура системы

```
┌─────────────┐
│   React UI   │ (Dashboard, Incidents, Details)
└──────┬──────┘
       │ REST API
       ↓
┌──────────────┐
│  FastAPI     │ ← AI Analysis (LLM)
│  Backend     │ ← Playbook Gen (LLM)
└──────┬───────┘
       │
       ↓
┌──────────────┐
│   MongoDB    │ (incidents, playbooks, alerts)
└──────────────┘
```

## 🎯 Основные API Endpoints

### Dashboard:
- `GET /api/dashboard/stats` - Общая статистика
- `GET /api/dashboard/severity-distribution` - Распределение по severity
- `GET /api/dashboard/recent-activity` - Недавняя активность

### Incidents:
- `GET /api/incidents` - Список инцидентов (с фильтрами)
- `GET /api/incidents/{id}` - Детали инцидента
- `PATCH /api/incidents/{id}` - Обновление статуса
- `POST /api/incidents/{id}/analyze` - **AI-анализ инцидента**
- `POST /api/incidents/{id}/playbook` - **Генерация playbook**

### MITRE ATT&CK:
- `GET /api/mitre/tactics` - Observed tactics

## 🎨 UI Компоненты

### 1. Dashboard View:
- KPI Cards (Critical, Open, In Progress, MTTR)
- Pie Chart (Severity Distribution)
- Activity Timeline
- Quick Actions

### 2. Incidents List:
- Filterable table
- Severity badges (Critical/High/Medium/Low)
- Status indicators
- Priority scores
- Quick view

### 3. Incident Detail View:
- **Header**: Title, Description, Severity, Status
- **Triage Actions**: Escalate, Resolve, False Positive
- **MITRE ATT&CK Mapping**: Tactics & Techniques visualization
- **AI Analysis Section**: 
  - Run AI Analysis button
  - Comprehensive threat assessment
  - Attack vector analysis
  - Impact evaluation
  - Investigation steps
- **Playbook Section**:
  - Generate Playbook button
  - Step-by-step response actions
  - Phase indicators (Contain/Eradicate/Recover)
  - Command examples
  - Prerequisites
- **Affected Assets & IOCs**

## 🔐 Security Features

- Risk scoring алгоритм
- Business context awareness
- Threat intelligence integration (в mock данных)
- MITRE ATT&CK framework mapping
- Incident correlation (graph-based, ready for expansion)

## 🚀 Как использовать

### 1. Dashboard
Откройте главную страницу для просмотра общей картины безопасности:
- Количество критических инцидентов
- Открытые случаи
- MTTR метрики
- Графики

### 2. Просмотр инцидентов
Нажмите "View All Incidents" или перейдите в раздел "Incidents":
- Используйте фильтры по severity и status
- Кликните на инцидент для детального просмотра

### 3. Анализ инцидента (AI-Powered)
На странице детального просмотра инцидента:
1. Нажмите **"Run AI Analysis"** 
2. Дождитесь результатов (используется GPT-4o-mini)
3. Изучите:
   - Threat Assessment
   - Attack Vector
   - Potential Impact
   - MITRE ATT&CK Mapping
   - Immediate Actions
   - Investigation Steps

### 4. Генерация Playbook
1. Нажмите **"Generate Playbook"**
2. Получите пошаговый plan реагирования:
   - Фаза Contain
   - Фаза Investigate
   - Фаза Eradicate
   - Фаза Recover
3. Каждый шаг содержит:
   - Конкретные действия
   - Команды для выполнения
   - Оценку времени

### 5. Triage Actions
Используйте quick actions для управления инцидентом:
- **Escalate to Tier-2**: Переводит в статус "in_progress"
- **Mark Resolved**: Закрывает инцидент
- **False Positive**: Помечает как ложное срабатывание

## 📈 Mock Data

Система содержит 8 предзаполненных реалистичных инцидентов:

1. **Ransomware Activity** (Critical) - Шифрование файлов, lateral movement
2. **Phishing Campaign** (High) - HR department targeted
3. **Data Exfiltration** (Critical) - 15GB to cloud storage
4. **VPN Brute Force** (High) - 5,000+ failed auth attempts
5. **PowerShell Attack** (Critical) - Obfuscated script on DC
6. **SQL Injection** (Medium) - Web application attack
7. **Insider Threat** (High) - Unauthorized data access
8. **DDoS Attack** (Medium) - Network flood

Каждый инцидент включает:
- Severity, Priority, Risk Score
- MITRE ATT&CK tactics & techniques
- Affected assets
- IOCs (IPs, hashes, domains, accounts)
- Timestamps

## 🔮 Возможности для расширения

Система спроектирована для масштабирования:

### Ready для добавления:
- Real SIEM integration (Splunk, ELK, QRadar)
- SOAR automation (TheHive, Cortex, Demisto)
- Threat Intel feeds (MISP, VirusTotal, AlienVault)
- Real-time log ingestion (Kafka, RabbitMQ)
- Graph database (Neo4j) для correlation
- User authentication (JWT, OAuth)
- Role-based access control
- Email notifications
- Webhook integrations
- Report generation (PDF)
- Forensic artifact collection
- Chat integration (Slack, Teams)

### ML/AI расширения:
- Anomaly detection models
- Supervised classification
- Time series analysis
- Behavioral analytics
- Threat hunting automation
- False positive reduction

## 🎓 MITRE ATT&CK Coverage

Реализовано отображение тактик и техник:
- Initial Access (T1566, T1190)
- Execution (T1059.001)
- Defense Evasion (T1027)
- Credential Access (T1110, T1078)
- Lateral Movement (T1021)
- Collection (T1005)
- Exfiltration (T1567)
- Impact (T1486, T1498)

## 💡 AI Capabilities

### NLP/LLM Features:
- **Threat Assessment**: Автоматическая оценка серьезности
- **Attack Vector Analysis**: Определение способа атаки
- **Impact Analysis**: Бизнес и технический импакт
- **MITRE Mapping**: Автоматическое сопоставление с ATT&CK
- **Actionable Recommendations**: Конкретные шаги для аналитика
- **Playbook Generation**: Создание response plan
- **Natural Language Explanations**: Понятные объяснения для всех уровней

### Используемые модели:
- **OpenAI GPT-4o-mini**: Основная модель для анализа
- **Alternative**: Claude, Gemini (через Emergent LLM Key)

## 🎯 Use Cases

### Tier-1 SOC Analyst:
1. Открывает Dashboard, видит 3 критических инцидента
2. Переходит к списку инцидентов
3. Фильтрует по "Critical" + "Open"
4. Открывает инцидент "Ransomware Activity"
5. Нажимает "Run AI Analysis" для понимания угрозы
6. Читает рекомендации
7. Нажимает "Escalate to Tier-2"

### Tier-2 SOC Analyst:
1. Получает эскалацию от Tier-1
2. Открывает детали инцидента
3. Изучает AI анализ
4. Нажимает "Generate Playbook"
5. Следует шагам playbook:
   - Isolate affected systems
   - Collect forensics
   - Eradicate threat
   - Restore services
6. Помечает как "Resolved"

### SOC Manager:
1. Просматривает Dashboard metrics
2. Анализирует MTTR и response times
3. Изучает severity distribution
4. Принимает решения о ресурсах

## 📝 Технические детали

### Environment Variables:
- `MONGO_URL`: MongoDB connection string
- `EMERGENT_LLM_KEY`: Universal AI key
- `REACT_APP_BACKEND_URL`: Backend API URL

### Ports:
- Frontend: 3000
- Backend: 8001
- MongoDB: 27017

### Supervisor services:
- `backend`: FastAPI server
- `frontend`: React dev server
- `mongodb`: Database

## ✨ Highlights

- ✅ Полностью рабочий MVP
- ✅ Реальный AI-анализ через LLM
- ✅ Автоматическая генерация playbook'ов
- ✅ Professional UI/UX для SOC аналитиков
- ✅ MITRE ATT&CK integration
- ✅ Risk scoring система
- ✅ Mock данные с реалистичными инцидентами
- ✅ Responsive design
- ✅ Production-ready архитектура

## 🎉 Готово к использованию!

Платформа полностью функциональна и готова для демонстрации всех ключевых возможностей AI-powered SOC.

---

**Built with ❤️ using Emergent AI Platform**
