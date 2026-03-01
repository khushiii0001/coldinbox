import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Dashboard stats
def test_dashboard_stats():
    r = requests.get(f"{BASE_URL}/api/dashboard/stats")
    assert r.status_code == 200
    d = r.json()
    assert "total_sent" in d
    assert "replies" in d
    assert "open_rate" in d
    assert "active_campaigns" in d
    assert d["total_sent"] > 0

# Get campaigns
def test_get_campaigns():
    r = requests.get(f"{BASE_URL}/api/campaigns")
    assert r.status_code == 200
    campaigns = r.json()
    assert isinstance(campaigns, list)
    assert len(campaigns) >= 5
    assert "id" in campaigns[0]
    assert "service" in campaigns[0]

# Get activity
def test_get_activity():
    r = requests.get(f"{BASE_URL}/api/activity")
    assert r.status_code == 200
    items = r.json()
    assert isinstance(items, list)
    assert len(items) > 0
    assert "type" in items[0]
    assert "message" in items[0]

# Analytics chart - 14 data points
def test_analytics_chart():
    r = requests.get(f"{BASE_URL}/api/analytics/chart")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 14
    assert "date" in data[0]
    assert "emails" in data[0]

# Analytics pie - 3 segments
def test_analytics_pie():
    r = requests.get(f"{BASE_URL}/api/analytics/pie")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list)
    assert len(data) == 3
    names = [d["name"] for d in data]
    assert "Replied" in names

# Create campaign
def test_create_campaign():
    payload = {
        "service": "TEST_SEO Agency",
        "target_url": "testsite.com",
        "client_name": "TEST_User",
        "client_email": "test@testsite.com",
        "tone": "formal",
        "send_mode": "instant",
        "follow_up_days": 3
    }
    r = requests.post(f"{BASE_URL}/api/campaigns", json=payload)
    assert r.status_code == 200
    d = r.json()
    assert "id" in d
    assert d["service"] == "TEST_SEO Agency"
    assert d["audit_summary"] is not None
    # Cleanup
    cid = d["id"]
    requests.delete(f"{BASE_URL}/api/campaigns/{cid}")

# Delete campaign
def test_delete_campaign():
    # Create first
    payload = {
        "service": "TEST_Delete",
        "target_url": "deleteme.com",
        "client_name": "TEST_Del",
        "client_email": "del@del.com",
        "tone": "casual",
        "send_mode": "instant",
        "follow_up_days": 1
    }
    r = requests.post(f"{BASE_URL}/api/campaigns", json=payload)
    cid = r.json()["id"]
    # Delete
    dr = requests.delete(f"{BASE_URL}/api/campaigns/{cid}")
    assert dr.status_code == 200
    # Verify 404 after delete - get all and check not present
    campaigns = requests.get(f"{BASE_URL}/api/campaigns").json()
    ids = [c["id"] for c in campaigns]
    assert cid not in ids

# Webhook proxy (n8n may return 404 but should not crash)
def test_webhook_proxy():
    r = requests.post(f"{BASE_URL}/api/webhook/proxy", json={"test": "data"})
    # n8n may return 404 but backend should not 500
    assert r.status_code in [200, 404, 502]


def test_user_register_and_generate_send():
    suffix = uuid.uuid4().hex[:8]
    email = f"user_{suffix}@test.com"

    profile_payload = {
        "userName": "Test User",
        "userEmail": email,
        "userCompanyName": "Test Co",
        "userWebsite": "testco.com",
        "service": "SEO Agency",
    }
    profile_res = requests.post(f"{BASE_URL}/api/users/register", json=profile_payload)
    assert profile_res.status_code == 200
    profile = profile_res.json()
    assert "id" in profile
    assert profile["userEmail"] == email

    dispatch_payload = {
        "userId": profile["id"],
        "clientName": "Client A",
        "clientEmail": "client@test.com",
        "website": "clientsite.com",
        "tone": "formal",
        "followUp": 3,
    }
    dispatch_res = requests.post(f"{BASE_URL}/api/outreach/generate-and-send", json=dispatch_payload)
    assert dispatch_res.status_code in [200, 502]
