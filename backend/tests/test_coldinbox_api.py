"""Backend API tests for ColdInbox AI"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')


class TestHealthAndStats:
    """Health and dashboard stats tests"""

    def test_api_root(self):
        r = requests.get(f"{BASE_URL}/api/")
        assert r.status_code == 200
        assert "message" in r.json()

    def test_dashboard_stats(self):
        r = requests.get(f"{BASE_URL}/api/dashboard/stats")
        assert r.status_code == 200
        data = r.json()
        assert "total_sent" in data
        assert "replies" in data
        assert "open_rate" in data
        assert "active_campaigns" in data
        assert "leads_generated" in data
        assert isinstance(data["total_sent"], int)
        assert isinstance(data["open_rate"], float)


class TestCampaigns:
    """Campaign CRUD tests"""

    def test_get_campaigns_returns_list(self):
        r = requests.get(f"{BASE_URL}/api/campaigns")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 5  # at least demo data

    def test_get_campaigns_structure(self):
        r = requests.get(f"{BASE_URL}/api/campaigns")
        campaigns = r.json()
        c = campaigns[0]
        assert "id" in c
        assert "service" in c
        assert "target_url" in c
        assert "status" in c
        assert "_id" not in c  # MongoDB _id must be excluded

    def test_create_campaign(self):
        payload = {
            "service": "TEST_SEO Agency",
            "target_url": "test-site.io",
            "client_name": "TEST_John Doe",
            "client_email": "TEST_john@test.io",
            "tone": "formal",
            "send_mode": "instant",
            "follow_up_days": 3
        }
        r = requests.post(f"{BASE_URL}/api/campaigns", json=payload)
        assert r.status_code == 200
        data = r.json()
        assert data["service"] == "TEST_SEO Agency"
        assert data["client_name"] == "TEST_John Doe"
        assert "id" in data
        assert "audit_summary" in data
        assert "email_subject" in data
        assert "email_preview" in data
        assert "_id" not in data
        return data["id"]

    def test_delete_campaign(self):
        # Create first
        payload = {
            "service": "TEST_Delete Service",
            "target_url": "delete-test.io",
            "client_name": "TEST_Delete User",
            "client_email": "TEST_delete@test.io",
            "tone": "casual",
            "send_mode": "instant",
            "follow_up_days": 1
        }
        create_r = requests.post(f"{BASE_URL}/api/campaigns", json=payload)
        assert create_r.status_code == 200
        campaign_id = create_r.json()["id"]

        # Delete
        del_r = requests.delete(f"{BASE_URL}/api/campaigns/{campaign_id}")
        assert del_r.status_code == 200

    def test_delete_nonexistent_campaign(self):
        r = requests.delete(f"{BASE_URL}/api/campaigns/nonexistent-id")
        assert r.status_code == 404


class TestActivity:
    """Activity feed tests"""

    def test_get_activity(self):
        r = requests.get(f"{BASE_URL}/api/activity")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) > 0

    def test_activity_structure(self):
        r = requests.get(f"{BASE_URL}/api/activity")
        items = r.json()
        item = items[0]
        assert "id" in item
        assert "type" in item
        assert "message" in item
        assert "created_at" in item
        assert "_id" not in item


class TestAnalytics:
    """Analytics endpoint tests"""

    def test_chart_data(self):
        r = requests.get(f"{BASE_URL}/api/analytics/chart")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 14  # 14 days
        item = data[0]
        assert "date" in item
        assert "emails" in item
        assert "replies" in item

    def test_pie_data(self):
        r = requests.get(f"{BASE_URL}/api/analytics/pie")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 3
        item = data[0]
        assert "name" in item
        assert "value" in item
