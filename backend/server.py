from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os
import logging
import uuid
import random
import json
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ─── Models ───────────────────────────────────────────────────────────────────

class CampaignCreate(BaseModel):
    service: str
    target_url: str
    client_name: str
    client_email: str
    tone: str = "formal"
    send_mode: str = "instant"
    follow_up_days: int = 3


class Campaign(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    service: str
    target_url: str
    client_name: str
    client_email: str
    tone: str
    send_mode: str
    follow_up_days: int
    status: str = "active"
    emails_sent: int = 0
    replies: int = 0
    open_rate: float = 0.0
    audit_summary: Optional[str] = None
    email_preview: Optional[str] = None
    email_subject: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ActivityItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str
    campaign_name: str
    target_url: Optional[str] = None
    message: str
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class UserProfileCreate(BaseModel):
    userName: str
    userEmail: str
    userCompanyName: str
    userWebsite: Optional[str] = ""
    service: str


class UserProfile(UserProfileCreate):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    updated_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class OutreachDispatchRequest(BaseModel):
    userId: Optional[str] = None
    userEmail: Optional[str] = None
    clientName: str
    clientEmail: str
    website: str
    tone: str
    followUp: int


# ─── Demo data helpers ────────────────────────────────────────────────────────

def make_campaign(service, url, name, email, tone, status, sent, replies, open_rate, days_ago):
    return {
        "id": str(uuid.uuid4()),
        "service": service,
        "target_url": url,
        "client_name": name,
        "client_email": email,
        "tone": tone,
        "send_mode": "sequence",
        "follow_up_days": 3,
        "status": status,
        "emails_sent": sent,
        "replies": replies,
        "open_rate": open_rate,
        "audit_summary": f"{url} lacks clear value proposition and conversion CTAs. Mobile performance score is below industry average.",
        "email_subject": f"Quick growth opportunity for {url}",
        "email_preview": f"Hi {name}, I noticed {url} has strong traffic but lacks clear conversion paths — here's how {service} can help...",
        "created_at": (datetime.now(timezone.utc) - timedelta(days=days_ago)).isoformat(),
    }


def make_activity(type_, campaign_name, url, message, minutes_ago):
    return {
        "id": str(uuid.uuid4()),
        "type": type_,
        "campaign_name": campaign_name,
        "target_url": url,
        "message": message,
        "created_at": (datetime.now(timezone.utc) - timedelta(minutes=minutes_ago)).isoformat(),
    }


DEMO_CAMPAIGNS = [
    make_campaign("SEO Agency", "acme.io", "Jordan Lee", "jordan@acme.io", "formal", "active", 847, 124, 68.4, 14),
    make_campaign("SaaS Growth Agency", "techflow.co", "Alex Chen", "alex@techflow.co", "casual", "active", 432, 67, 54.2, 10),
    make_campaign("E-commerce Consulting", "shopify-brand.com", "Maria Garcia", "maria@shopify-brand.com", "persuasive", "completed", 1200, 198, 72.1, 20),
    make_campaign("Content Agency", "blogmaster.dev", "Sam Kim", "sam@blogmaster.dev", "formal", "active", 321, 45, 49.8, 7),
    make_campaign("Performance Marketing", "adtech.co", "Chris Park", "chris@adtech.co", "casual", "pending", 0, 0, 0.0, 2),
]

DEMO_ACTIVITIES = [
    make_activity("reply_received", "acme.io", "acme.io", "Reply received from Jordan Lee", 5),
    make_activity("email_sent", "techflow.co", "techflow.co", "Cold email sent to Alex Chen", 32),
    make_activity("website_audited", "blogmaster.dev", "blogmaster.dev", "Website audit completed for blogmaster.dev", 78),
    make_activity("follow_up_scheduled", "techflow.co", "techflow.co", "Follow-up scheduled for Day 3", 120),
    make_activity("email_sent", "acme.io", "acme.io", "Initial outreach sent to Jordan Lee", 180),
    make_activity("website_audited", "techflow.co", "techflow.co", "Website audit completed for techflow.co", 240),
    make_activity("reply_received", "shopify-brand.com", "shopify-brand.com", "Reply received from Maria Garcia", 360),
    make_activity("email_sent", "shopify-brand.com", "shopify-brand.com", "Follow-up sent to Maria Garcia", 480),
    make_activity("follow_up_scheduled", "adtech.co", "adtech.co", "Follow-up sequence activated", 600),
    make_activity("website_audited", "adtech.co", "adtech.co", "Website audit completed for adtech.co", 720),
]

N8N_URL = "https://cold-inbox.app.n8n.cloud/webhook/ae347485-6310-4208-8f8f-d30a9e4efc0f"


@app.on_event("startup")
async def seed_demo_data():
    # Create collections/indexes used as logical tables.
    await db.user_profiles.create_index("id", unique=True)
    await db.user_profiles.create_index("userEmail", unique=True)
    await db.campaigns.create_index("id", unique=True)
    await db.activities.create_index("id", unique=True)

    count = await db.campaigns.count_documents({})
    if count == 0:
        await db.campaigns.insert_many(DEMO_CAMPAIGNS)
        await db.activities.insert_many(DEMO_ACTIVITIES)
        logger.info("Demo data seeded successfully")


# ─── Routes ───────────────────────────────────────────────────────────────────

@api_router.get("/")
async def root():
    return {"message": "ColdInbox AI API is running"}


@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    campaigns = await db.campaigns.find({}, {"_id": 0}).to_list(1000)
    total_sent = sum(c.get("emails_sent", 0) for c in campaigns)
    total_replies = sum(c.get("replies", 0) for c in campaigns)
    open_rates = [c.get("open_rate", 0) for c in campaigns if c.get("emails_sent", 0) > 0]
    avg_open_rate = sum(open_rates) / max(len(open_rates), 1)
    active = sum(1 for c in campaigns if c.get("status") == "active")
    return {
        "total_sent": total_sent,
        "replies": total_replies,
        "open_rate": round(avg_open_rate, 1),
        "active_campaigns": active,
        "leads_generated": total_replies,
    }


@api_router.get("/campaigns")
async def get_campaigns():
    campaigns = await db.campaigns.find({}, {"_id": 0}).to_list(1000)
    campaigns.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return campaigns


@api_router.post("/campaigns")
async def create_campaign(data: CampaignCreate):
    audit_summary = f"Website {data.target_url} has growth potential in conversion optimization and lead capture."
    email_subject = f"Quick growth opportunity for {data.target_url}"
    email_preview = f"Hi {data.client_name}, I came across {data.target_url} and noticed a few exciting growth opportunities that align with {data.service}."

    try:
        llm_key = os.environ.get("EMERGENT_LLM_KEY", "")
        if llm_key:
            chat = LlmChat(
                api_key=llm_key,
                session_id=str(uuid.uuid4()),
                system_message="You are an expert cold email copywriter and website auditor. Always respond with valid JSON only, no markdown.",
            ).with_model("openai", "gpt-4o")

            prompt = f"""Analyze this outreach scenario:
- Target Website: {data.target_url}
- Service Offered: {data.service}
- Client Name: {data.client_name}
- Tone: {data.tone}

Return ONLY a valid JSON object with these exact keys:
{{
  "audit": "2-sentence audit identifying weaknesses or growth opportunities on the website",
  "email_subject": "Compelling cold email subject line under 60 chars",
  "email_body": "3-4 sentence personalized cold email in {data.tone} tone to {data.client_name}"
}}"""

            response = await chat.send_message(UserMessage(text=prompt))
            clean = response.strip().strip("```json").strip("```").strip()
            parsed = json.loads(clean)
            audit_summary = parsed.get("audit", audit_summary)
            email_subject = parsed.get("email_subject", email_subject)
            email_preview = parsed.get("email_body", email_preview)
    except Exception as e:
        logger.error(f"AI generation error: {e}")

    campaign = Campaign(
        service=data.service,
        target_url=data.target_url,
        client_name=data.client_name,
        client_email=data.client_email,
        tone=data.tone,
        send_mode=data.send_mode,
        follow_up_days=data.follow_up_days,
        emails_sent=1,
        replies=0,
        open_rate=0.0,
        audit_summary=audit_summary,
        email_subject=email_subject,
        email_preview=email_preview,
    )

    await db.campaigns.insert_one(campaign.model_dump())

    activities = [
        ActivityItem(
            type="website_audited",
            campaign_name=data.target_url,
            target_url=data.target_url,
            message=f"Website audit completed for {data.target_url}",
        ),
        ActivityItem(
            type="email_sent",
            campaign_name=data.target_url,
            target_url=data.target_url,
            message=f"Cold email sent to {data.client_name}",
        ),
    ]
    await db.activities.insert_many([a.model_dump() for a in activities])
    return campaign


@api_router.post("/webhook/proxy")
async def proxy_webhook(payload: dict):
    """Proxy the n8n webhook call from backend to avoid CORS."""
    import httpx
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                N8N_URL,
                json=payload,
                headers={"Content-Type": "application/json"},
            )
        return {"status": resp.status_code, "ok": resp.status_code < 400}
    except Exception as e:
        logger.error(f"Webhook proxy error: {e}")
        raise HTTPException(status_code=502, detail=str(e))


@api_router.post("/users/register")
async def register_user_profile(data: UserProfileCreate):
    now = datetime.now(timezone.utc).isoformat()
    await db.user_profiles.update_one(
        {"userEmail": data.userEmail.strip().lower()},
        {
            "$set": {
                "userName": data.userName.strip(),
                "userEmail": data.userEmail.strip().lower(),
                "userCompanyName": data.userCompanyName.strip(),
                "userWebsite": (data.userWebsite or "").strip(),
                "service": data.service.strip(),
                "updated_at": now,
            },
            "$setOnInsert": {
                "id": str(uuid.uuid4()),
                "created_at": now,
            },
        },
        upsert=True,
    )
    user = await db.user_profiles.find_one(
        {"userEmail": data.userEmail.strip().lower()},
        {"_id": 0},
    )
    return user


@api_router.put("/users/{user_id}")
async def update_user_profile(user_id: str, data: UserProfileCreate):
    result = await db.user_profiles.update_one(
        {"id": user_id},
        {
            "$set": {
                "userName": data.userName.strip(),
                "userEmail": data.userEmail.strip().lower(),
                "userCompanyName": data.userCompanyName.strip(),
                "userWebsite": (data.userWebsite or "").strip(),
                "service": data.service.strip(),
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
        },
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User profile not found")
    user = await db.user_profiles.find_one({"id": user_id}, {"_id": 0})
    return user


@api_router.post("/outreach/generate-and-send")
async def generate_audit_and_send_email(data: OutreachDispatchRequest):
    if data.userId:
        user = await db.user_profiles.find_one({"id": data.userId}, {"_id": 0})
    elif data.userEmail:
        user = await db.user_profiles.find_one({"userEmail": data.userEmail.strip().lower()}, {"_id": 0})
    else:
        raise HTTPException(status_code=400, detail="userId or userEmail is required")

    if not user:
        raise HTTPException(status_code=404, detail="User profile not found")

    payload = {
        "service": user.get("service", ""),
        "userEmail": user.get("userEmail", ""),
        "userName": user.get("userName", ""),
        "userCompanyName": user.get("userCompanyName", ""),
        "clientName": data.clientName,
        "clientEmail": data.clientEmail,
        "website": data.website,
        "tone": data.tone,
        "followUp": int(data.followUp),
    }

    import httpx
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                N8N_URL,
                json=payload,
                headers={"Content-Type": "application/json"},
            )
        return {"status": resp.status_code, "ok": resp.status_code < 400}
    except Exception as e:
        logger.error(f"Generate-and-send webhook error: {e}")
        raise HTTPException(status_code=502, detail=str(e))


@api_router.delete("/campaigns/{campaign_id}")
async def delete_campaign(campaign_id: str):
    result = await db.campaigns.delete_one({"id": campaign_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return {"message": "Campaign deleted"}


@api_router.get("/activity")
async def get_activity():
    activities = await db.activities.find({}, {"_id": 0}).to_list(1000)
    activities.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return activities[:20]


@api_router.get("/analytics/chart")
async def get_analytics_chart():
    today = datetime.now(timezone.utc)
    base = [45, 72, 58, 90, 65, 84, 78, 95, 112, 88, 67, 104, 119, 98]
    data = []
    for i in range(13, -1, -1):
        date = today - timedelta(days=i)
        emails = base[13 - i] + random.randint(-8, 8)
        data.append({
            "date": date.strftime("%b %d"),
            "emails": max(emails, 10),
            "replies": max(int(emails * 0.15), 2),
        })
    return data


@api_router.get("/analytics/pie")
async def get_analytics_pie():
    return [
        {"name": "Replied", "value": 18},
        {"name": "Opened", "value": 45},
        {"name": "No Opens", "value": 37},
    ]


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
