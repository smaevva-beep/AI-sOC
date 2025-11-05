from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
import uuid
import random
from emergentintegrations.llm.chat import LlmChat, UserMessage

load_dotenv()

app = FastAPI(title="AI-SOC Analyst API")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB setup
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/")
client = AsyncIOMotorClient(MONGO_URL)
db = client.aisoc

# Collections
incidents_collection = db.incidents
alerts_collection = db.alerts
logs_collection = db.logs
playbooks_collection = db.playbooks

# Pydantic Models
class Alert(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    incident_id: Optional[str] = None
    title: str
    severity: str  # critical, high, medium, low
    source: str
    timestamp: datetime
    raw_data: Dict[str, Any]
    acknowledged: bool = False

class Log(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime
    source: str
    event_type: str
    message: str
    metadata: Dict[str, Any]

class Incident(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    severity: str  # critical, high, medium, low
    priority: int  # 1-10
    status: str  # open, in_progress, resolved, false_positive
    created_at: datetime
    updated_at: datetime
    assigned_to: Optional[str] = None
    alert_ids: List[str] = []
    mitre_tactics: List[str] = []
    mitre_techniques: List[str] = []
    ai_analysis: Optional[Dict[str, Any]] = None
    playbook_id: Optional[str] = None
    risk_score: Optional[float] = None
    affected_assets: List[str] = []
    indicators: Dict[str, List[str]] = {}

class Playbook(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    incident_id: str
    title: str
    steps: List[Dict[str, Any]]
    created_at: datetime
    confidence: float
    prerequisites: List[str] = []

# Initialize mock data on startup
@app.on_event("startup")
async def startup_event():
    # Check if data already exists
    existing_incidents = await incidents_collection.count_documents({})
    if existing_incidents > 0:
        print("Mock data already exists")
        return
    
    print("Initializing mock data...")
    
    # Mock incidents data
    mock_incidents = [
        {
            "id": str(uuid.uuid4()),
            "title": "Suspected Ransomware Activity Detected",
            "description": "Multiple file encryption events detected on critical file server. Lateral movement observed from compromised workstation.",
            "severity": "critical",
            "priority": 10,
            "status": "in_progress",
            "created_at": datetime.utcnow() - timedelta(hours=2),
            "updated_at": datetime.utcnow() - timedelta(minutes=15),
            "assigned_to": "tier2-analyst-001",
            "alert_ids": [],
            "mitre_tactics": ["Impact", "Lateral Movement"],
            "mitre_techniques": ["T1486 - Data Encrypted for Impact", "T1021 - Remote Services"],
            "risk_score": 9.5,
            "affected_assets": ["FILE-SRV-01", "WKS-FINANCE-042"],
            "indicators": {
                "ips": ["192.168.10.142", "10.0.5.8"],
                "hashes": ["a3c5e3f2d1b4a9e8f7c6d5e4f3a2b1c0"],
                "domains": ["malicious-c2.darknet"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Phishing Campaign Targeting HR Department",
            "description": "15 employees received sophisticated phishing emails. 3 clicked on malicious links. Credentials potentially compromised.",
            "severity": "high",
            "priority": 8,
            "status": "open",
            "created_at": datetime.utcnow() - timedelta(hours=5),
            "updated_at": datetime.utcnow() - timedelta(hours=4),
            "alert_ids": [],
            "mitre_tactics": ["Initial Access", "Credential Access"],
            "mitre_techniques": ["T1566 - Phishing", "T1078 - Valid Accounts"],
            "risk_score": 7.8,
            "affected_assets": ["HR-PORTAL", "EMAIL-GW-01"],
            "indicators": {
                "ips": ["185.220.101.32"],
                "domains": ["hr-portal-secure.tk", "company-benefits.ml"],
                "emails": ["noreply@hr-portal-secure.tk"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Anomalous Data Exfiltration to Cloud Storage",
            "description": "Large volume of data (15GB) uploaded to unauthorized cloud storage service from production database server.",
            "severity": "critical",
            "priority": 9,
            "status": "open",
            "created_at": datetime.utcnow() - timedelta(hours=1),
            "updated_at": datetime.utcnow() - timedelta(minutes=30),
            "alert_ids": [],
            "mitre_tactics": ["Exfiltration"],
            "mitre_techniques": ["T1567 - Exfiltration Over Web Service"],
            "risk_score": 9.2,
            "affected_assets": ["DB-PROD-01"],
            "indicators": {
                "ips": ["104.18.44.22"],
                "domains": ["transfer.sh", "file.io"],
                "accounts": ["svc_backup_temp"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Brute Force Attack Against VPN Gateway",
            "description": "Over 5,000 failed authentication attempts detected against VPN endpoint from multiple IP addresses.",
            "severity": "high",
            "priority": 7,
            "status": "in_progress",
            "created_at": datetime.utcnow() - timedelta(hours=8),
            "updated_at": datetime.utcnow() - timedelta(hours=2),
            "assigned_to": "tier1-analyst-003",
            "alert_ids": [],
            "mitre_tactics": ["Credential Access"],
            "mitre_techniques": ["T1110 - Brute Force"],
            "risk_score": 6.5,
            "affected_assets": ["VPN-GW-01"],
            "indicators": {
                "ips": ["45.142.212.61", "185.220.101.18", "91.219.236.22"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Suspicious PowerShell Execution on Domain Controller",
            "description": "Obfuscated PowerShell script executed with administrative privileges. Base64 encoded commands detected.",
            "severity": "critical",
            "priority": 10,
            "status": "open",
            "created_at": datetime.utcnow() - timedelta(minutes=45),
            "updated_at": datetime.utcnow() - timedelta(minutes=45),
            "alert_ids": [],
            "mitre_tactics": ["Execution", "Defense Evasion"],
            "mitre_techniques": ["T1059.001 - PowerShell", "T1027 - Obfuscated Files or Information"],
            "risk_score": 9.8,
            "affected_assets": ["DC-PRIMARY-01"],
            "indicators": {
                "hashes": ["b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3"],
                "commands": ["powershell.exe -enc JABz..."]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Web Application SQL Injection Attempt",
            "description": "Multiple SQL injection attempts detected against customer portal. WAF blocked attacks but application may be vulnerable.",
            "severity": "medium",
            "priority": 6,
            "status": "resolved",
            "created_at": datetime.utcnow() - timedelta(days=1),
            "updated_at": datetime.utcnow() - timedelta(hours=20),
            "assigned_to": "tier2-analyst-002",
            "alert_ids": [],
            "mitre_tactics": ["Initial Access"],
            "mitre_techniques": ["T1190 - Exploit Public-Facing Application"],
            "risk_score": 5.5,
            "affected_assets": ["WEB-APP-CUSTOMER-PORTAL"],
            "indicators": {
                "ips": ["103.28.92.45"],
                "payloads": ["' OR '1'='1", "UNION SELECT * FROM users--"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Insider Threat: Unauthorized Data Access",
            "description": "Employee accessed sensitive financial records outside normal working hours. No business justification found.",
            "severity": "high",
            "priority": 8,
            "status": "in_progress",
            "created_at": datetime.utcnow() - timedelta(hours=12),
            "updated_at": datetime.utcnow() - timedelta(hours=6),
            "assigned_to": "tier3-forensics-001",
            "alert_ids": [],
            "mitre_tactics": ["Collection"],
            "mitre_techniques": ["T1005 - Data from Local System"],
            "risk_score": 7.2,
            "affected_assets": ["ERP-FINANCE-DB"],
            "indicators": {
                "accounts": ["jsmith@company.com"],
                "accessed_files": ["Q4_Financial_Report.xlsx", "Salary_Data_2024.csv"]
            }
        },
        {
            "id": str(uuid.uuid4()),
            "title": "DDoS Attack Against Public Website",
            "description": "Distributed denial of service attack detected. Traffic spike from 2,500+ unique IPs. CDN mitigation activated.",
            "severity": "medium",
            "priority": 5,
            "status": "resolved",
            "created_at": datetime.utcnow() - timedelta(days=2),
            "updated_at": datetime.utcnow() - timedelta(days=2, hours=-3),
            "assigned_to": "tier1-analyst-001",
            "alert_ids": [],
            "mitre_tactics": ["Impact"],
            "mitre_techniques": ["T1498 - Network Denial of Service"],
            "risk_score": 4.5,
            "affected_assets": ["WWW-PUBLIC-01"],
            "indicators": {
                "ips": ["Multiple botnets"],
                "attack_type": ["HTTP Flood"]
            }
        }
    ]
    
    await incidents_collection.insert_many(mock_incidents)
    print(f"Inserted {len(mock_incidents)} mock incidents")

# API Endpoints

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "AI-SOC Analyst"}

@app.get("/api/dashboard/stats")
async def get_dashboard_stats():
    """Get overall dashboard statistics"""
    total_incidents = await incidents_collection.count_documents({})
    critical_incidents = await incidents_collection.count_documents({"severity": "critical"})
    open_incidents = await incidents_collection.count_documents({"status": "open"})
    in_progress = await incidents_collection.count_documents({"status": "in_progress"})
    
    # Calculate metrics
    avg_response_time = random.uniform(15, 45)  # minutes (mock)
    mttr = random.uniform(2, 8)  # hours (mock)
    
    # Recent activity (last 24h)
    yesterday = datetime.utcnow() - timedelta(days=1)
    recent_incidents = await incidents_collection.count_documents({
        "created_at": {"$gte": yesterday}
    })
    
    return {
        "total_incidents": total_incidents,
        "critical_incidents": critical_incidents,
        "open_incidents": open_incidents,
        "in_progress_incidents": in_progress,
        "avg_response_time_minutes": round(avg_response_time, 1),
        "mttr_hours": round(mttr, 1),
        "recent_incidents_24h": recent_incidents
    }

@app.get("/api/incidents")
async def get_incidents(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    limit: int = 100
):
    """Get all incidents with optional filters"""
    query = {}
    if status:
        query["status"] = status
    if severity:
        query["severity"] = severity
    
    incidents = await incidents_collection.find(query, {"_id": 0}).sort("created_at", -1).limit(limit).to_list(length=limit)
    return {"incidents": incidents, "count": len(incidents)}

@app.get("/api/incidents/{incident_id}")
async def get_incident(incident_id: str):
    """Get incident details by ID"""
    incident = await incidents_collection.find_one({"id": incident_id}, {"_id": 0})
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident

@app.post("/api/incidents/{incident_id}/analyze")
async def analyze_incident(incident_id: str):
    """Perform AI analysis on an incident using LLM"""
    incident = await incidents_collection.find_one({"id": incident_id}, {"_id": 0})
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    # Check if analysis already exists
    if incident.get("ai_analysis"):
        return incident["ai_analysis"]
    
    try:
        # Initialize LLM Chat with Emergent Universal Key
        api_key = os.getenv("EMERGENT_LLM_KEY")
        chat = LlmChat(
            api_key=api_key,
            session_id=f"incident-analysis-{incident_id}",
            system_message="You are a cybersecurity expert specialized in threat analysis, MITRE ATT&CK framework, and incident response. Provide detailed, actionable analysis."
        ).with_model("openai", "gpt-4o-mini")
        
        # Prepare analysis prompt
        prompt = f"""
Analyze the following security incident and provide a comprehensive assessment:

INCIDENT DETAILS:
Title: {incident['title']}
Description: {incident['description']}
Severity: {incident['severity']}
Affected Assets: {', '.join(incident.get('affected_assets', []))}
Indicators of Compromise:
{incident.get('indicators', {})}

Provide analysis in the following structure:
1. THREAT ASSESSMENT: Explain the nature and severity of the threat
2. ATTACK VECTOR: How did the attack likely occur?
3. POTENTIAL IMPACT: What are the business and technical impacts?
4. MITRE ATT&CK MAPPING: Confirm or refine the tactics and techniques
5. IMMEDIATE ACTIONS: What should be done right now?
6. INVESTIGATION STEPS: What additional forensics are needed?

Be specific and actionable.
"""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        ai_analysis = {
            "analysis_text": response,
            "generated_at": datetime.utcnow().isoformat(),
            "model": "gpt-4o-mini",
            "confidence": 0.85
        }
        
        # Update incident with AI analysis
        await incidents_collection.update_one(
            {"id": incident_id},
            {"$set": {"ai_analysis": ai_analysis, "updated_at": datetime.utcnow()}}
        )
        
        return ai_analysis
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

@app.post("/api/incidents/{incident_id}/playbook")
async def generate_playbook(incident_id: str):
    """Generate response playbook for an incident"""
    incident = await incidents_collection.find_one({"id": incident_id}, {"_id": 0})
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    # Check if playbook already exists
    if incident.get("playbook_id"):
        playbook = await playbooks_collection.find_one({"id": incident["playbook_id"]}, {"_id": 0})
        if playbook:
            return playbook
    
    try:
        # Initialize LLM Chat
        api_key = os.getenv("EMERGENT_LLM_KEY")
        chat = LlmChat(
            api_key=api_key,
            session_id=f"playbook-gen-{incident_id}",
            system_message="You are an incident response expert. Generate clear, step-by-step playbooks for security incidents."
        ).with_model("openai", "gpt-4o-mini")
        
        prompt = f"""
Generate a detailed incident response playbook for this security incident:

Title: {incident['title']}
Description: {incident['description']}
Severity: {incident['severity']}
MITRE Tactics: {', '.join(incident.get('mitre_tactics', []))}
Affected Assets: {', '.join(incident.get('affected_assets', []))}

Create a JSON playbook with these steps (return ONLY valid JSON):
{{
  "title": "Response Playbook Title",
  "steps": [
    {{
      "step_number": 1,
      "phase": "Contain|Eradicate|Recover|Investigate",
      "action": "Description of action",
      "commands": ["specific commands or procedures"],
      "duration_estimate": "time estimate"
    }}
  ],
  "prerequisites": ["list of prerequisites"],
  "confidence": 0.9
}}

Provide 5-8 actionable steps covering containment, eradication, and recovery phases.
"""
        
        user_message = UserMessage(text=prompt)
        response = await chat.send_message(user_message)
        
        # Parse LLM response (assuming it returns JSON)
        import json
        try:
            # Try to extract JSON from response
            response_text = response.strip()
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            playbook_data = json.loads(response_text)
        except:
            # Fallback to structured playbook
            playbook_data = {
                "title": f"Response Playbook: {incident['title']}",
                "steps": [
                    {
                        "step_number": 1,
                        "phase": "Contain",
                        "action": "Isolate affected systems from network",
                        "commands": ["Disable network adapters", "Update firewall rules"],
                        "duration_estimate": "15 minutes"
                    },
                    {
                        "step_number": 2,
                        "phase": "Investigate",
                        "action": "Collect forensic evidence",
                        "commands": ["Capture memory dump", "Export security logs"],
                        "duration_estimate": "30 minutes"
                    },
                    {
                        "step_number": 3,
                        "phase": "Eradicate",
                        "action": "Remove malicious artifacts",
                        "commands": ["Run antimalware scan", "Delete malicious files"],
                        "duration_estimate": "45 minutes"
                    },
                    {
                        "step_number": 4,
                        "phase": "Recover",
                        "action": "Restore systems and services",
                        "commands": ["Restore from clean backup", "Reset credentials"],
                        "duration_estimate": "2 hours"
                    }
                ],
                "prerequisites": ["Admin access", "Backup verification"],
                "confidence": 0.85
            }
        
        # Create playbook document
        playbook = {
            "id": str(uuid.uuid4()),
            "incident_id": incident_id,
            "title": playbook_data.get("title", f"Playbook for {incident['title']}"),
            "steps": playbook_data.get("steps", []),
            "created_at": datetime.utcnow().isoformat(),
            "confidence": playbook_data.get("confidence", 0.85),
            "prerequisites": playbook_data.get("prerequisites", [])
        }
        
        # Insert and get the ID before returning
        playbook_id = playbook["id"]
        await playbooks_collection.insert_one(playbook.copy())
        
        # Update incident with playbook reference
        await incidents_collection.update_one(
            {"id": incident_id},
            {"$set": {"playbook_id": playbook_id, "updated_at": datetime.utcnow()}}
        )
        
        # Return without _id field
        return playbook
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Playbook generation failed: {str(e)}")

@app.patch("/api/incidents/{incident_id}")
async def update_incident(incident_id: str, updates: dict):
    """Update incident (status, assignment, etc.)"""
    allowed_updates = ["status", "assigned_to", "priority", "severity"]
    update_data = {k: v for k, v in updates.items() if k in allowed_updates}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await incidents_collection.update_one(
        {"id": incident_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    return {"success": True, "message": "Incident updated"}

@app.get("/api/dashboard/severity-distribution")
async def get_severity_distribution():
    """Get incident count by severity for charts"""
    pipeline = [
        {"$group": {"_id": "$severity", "count": {"$sum": 1}}}
    ]
    results = await incidents_collection.aggregate(pipeline).to_list(length=10)
    
    severity_map = {"critical": 0, "high": 0, "medium": 0, "low": 0}
    for result in results:
        severity_map[result["_id"]] = result["count"]
    
    return {
        "data": [
            {"name": "Critical", "value": severity_map["critical"], "color": "#ef4444"},
            {"name": "High", "value": severity_map["high"], "color": "#f59e0b"},
            {"name": "Medium", "value": severity_map["medium"], "color": "#3b82f6"},
            {"name": "Low", "value": severity_map["low"], "color": "#10b981"}
        ]
    }

@app.get("/api/dashboard/recent-activity")
async def get_recent_activity():
    """Get recent incident activity timeline"""
    incidents = await incidents_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(10).to_list(length=10)
    
    activity = []
    for inc in incidents:
        activity.append({
            "id": inc["id"],
            "title": inc["title"],
            "severity": inc["severity"],
            "status": inc["status"],
            "timestamp": inc["created_at"].isoformat(),
            "action": "created"
        })
    
    return {"activity": activity}

@app.get("/api/mitre/tactics")
async def get_mitre_tactics():
    """Get all MITRE ATT&CK tactics observed in incidents"""
    pipeline = [
        {"$unwind": "$mitre_tactics"},
        {"$group": {"_id": "$mitre_tactics", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    results = await incidents_collection.aggregate(pipeline).to_list(length=50)
    
    return {
        "tactics": [{
            "name": r["_id"],
            "count": r["count"]
        } for r in results]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)