# 🚀 AI-SOC Analyst - Quick Start Guide

## Что построено

Полнофункциональная платформа Security Operations Center с AI-анализом инцидентов безопасности.

## Открыть приложение

**Frontend URL**: https://ai-soc2-g0hdg8d4.onporter.run

## 🎯 Быстрый тест всех функций

### 1. Dashboard (Главная страница)
- Откройте приложение
- Увидите: 3 критических инцидента, метрики MTTR, графики
- Все данные в реальном времени из MongoDB

### 2. Просмотр инцидентов
- Нажмите **"View All Incidents"** или вкладку **"Incidents"**
- Увидите 8 реалистичных security incidents
- Попробуйте фильтры:
  - Severity: Critical / High / Medium / Low
  - Status: Open / In Progress / Resolved

### 3. ✨ AI-Анализ инцидента (ГЛАВНАЯ ФИЧА!)
1. Кликните на любой инцидент (например, "Suspicious PowerShell Execution")
2. На странице деталей нажмите **"🤖 Run AI Analysis"**
3. Подождите 5-10 секунд
4. Получите полный AI-анализ:
   - Threat Assessment
   - Attack Vector (как произошла атака)
   - Potential Impact (бизнес и технический)
   - MITRE ATT&CK Mapping (автоматически)
   - Immediate Actions (что делать прямо сейчас)
   - Investigation Steps (план расследования)

**Это реальный AI-анализ через OpenAI GPT-4o-mini!**

### 4. 📋 Генерация Playbook (ВТОРАЯ ГЛАВНАЯ ФИЧА!)
1. На той же странице нажмите **"📋 Generate Playbook"**
2. Подождите 5-10 секунд
3. Получите пошаговый response plan:
   - **Contain**: Изоляция системы
   - **Investigate**: Сбор evidence
   - **Eradicate**: Удаление угрозы
   - **Recover**: Восстановление сервисов
4. Каждый шаг содержит:
   - Конкретные команды PowerShell/bash
   - Оценку времени выполнения
   - Phase indicator

**Это реальная генерация через AI!**

### 5. Triage Actions (Действия аналитика)
Попробуйте кнопки управления:
- **"Escalate to Tier-2"** - эскалация инцидента
- **"Mark Resolved"** - закрытие инцидента
- **"False Positive"** - пометка как ложное срабатывание

### 6. MITRE ATT&CK Visualization
Прокрутите страницу инцидента - увидите:
- **Tactics**: Initial Access, Execution, Defense Evasion
- **Techniques**: T1059.001 (PowerShell), T1027 (Obfuscation)
- Красивые gradient badges

### 7. IOCs и Assets
В конце страницы:
- **Affected Assets**: Список скомпрометированных систем
- **Indicators of Compromise**: IP-адреса, hashes, domains

## 🎨 UI Features

- **Dark theme** (SOC-стиль)
- **Responsive design** (работает на всех экранах)
- **Real-time updates** (данные из MongoDB)
- **Interactive charts** (Recharts)
- **Gradient badges** (severity, status, MITRE)
- **Loading animations** (при AI-анализе)

## 🧪 Примеры для тестирования

### Инциденты с разными типами атак:

1. **"Suspicious PowerShell Execution"** (Critical)
   - Атака через PowerShell на Domain Controller
   - MITRE: Execution, Defense Evasion

2. **"Ransomware Activity Detected"** (Critical)
   - Шифрование файлов + lateral movement
   - MITRE: Impact, Lateral Movement

3. **"Phishing Campaign"** (High)
   - 15 сотрудников получили фишинг
   - MITRE: Initial Access, Credential Access

4. **"Data Exfiltration"** (Critical)
   - 15GB загружено в облако
   - MITRE: Exfiltration

## 🔥 Ключевые технологии

- **Backend**: FastAPI + MongoDB + OpenAI GPT-4o-mini
- **Frontend**: React 18 + Tailwind CSS + Recharts
- **AI**: Emergent LLM Key (универсальный для OpenAI/Claude/Gemini)

## 📊 Метрики системы

- **8 инцидентов** (mock data)
- **3 critical** (требуют немедленного внимания)
- **MTTR**: ~4-7 часов (рассчитывается)
- **Response time**: ~30-40 минут (рассчитывается)

## ✅ Что работает на 100%

1. ✅ Dashboard с live метриками
2. ✅ Incident management (CRUD)
3. ✅ AI-анализ инцидентов (реальный GPT-4o-mini)
4. ✅ Auto-generation playbook'ов (реальный AI)
5. ✅ MITRE ATT&CK mapping
6. ✅ Risk scoring (1-10)
7. ✅ Triage interface (Tier-1/2)
8. ✅ Фильтры и поиск
9. ✅ IOCs visualization
10. ✅ Responsive UI

## 🎓 Для кого это

- **SOC Analysts (Tier-1)**: Quick triage, AI-помощник
- **Security Engineers (Tier-2/3)**: Deep investigation, playbook execution
- **SOC Managers**: Metrics, KPI, reporting
- **Threat Hunters**: MITRE mapping, IOCs

## 💡 Pro Tips

1. **Попробуйте AI на разных инцидентах** - каждый даст уникальный анализ
2. **Изучите playbook команды** - это реальные PowerShell/bash команды
3. **Используйте фильтры** - найдите все critical + open инциденты
4. **Посмотрите MITRE techniques** - все актуальные тактики и техники
5. **Проверьте IOCs** - реалистичные IP, hashes, domains

## 🚀 Следующие шаги (если нужно расширение)

- Real SIEM integration (Splunk, ELK)
- SOAR automation (TheHive)
- Threat Intel feeds (MISP)
- Authentication (JWT)
- Email notifications
- PDF reports

---

**Все работает из коробки! Просто откройте URL и начните тестировать! 🎉**
