import os
import tempfile
import unittest
from unittest.mock import patch

os.environ["GEMINI_API_KEY"]=""
os.environ["GEMINI_MODEL"]=""
os.environ["SMTP_HOST"]=""
os.environ["RATE_LIMIT_PER_MINUTE"]="100"
os.environ["DATA_DIR"]=tempfile.mkdtemp()

from fastapi.testclient import TestClient
from main import app
from workflow import chat
from knowledge import PROVIDER
from job_match import analyze

class API(unittest.TestCase):
    def setUp(self):
        self.c=TestClient(app)

    def test_health(self):
        self.assertEqual(self.c.get("/api/health").json()["mode"],"retrieval")

    def test_grounded_chat(self):
        r=self.c.post("/api/chat",json={"message":"What generative AI match summaries has Kanhaiya worked on?"})
        self.assertEqual(r.status_code,200)
        self.assertIn("scorecard",r.json()["answer"].lower())
        self.assertTrue(r.json()["sources"])
        self.assertEqual(r.json()["mode"],"retrieval")

    def test_not_invent_notice(self):
        t=self.c.post("/api/chat",json={"message":"What is the notice period?"}).json()
        self.assertIn("No current",t["answer"])

    def test_unknown(self):
        t=self.c.post("/api/chat",json={"message":"zqxxvk mysteryxyz"}).json()
        self.assertIn("couldn't find",t["answer"])

    def test_resume_action(self):
        t=self.c.post("/api/chat",json={"message":"Share a React Native resume"}).json()
        self.assertEqual(t["actions"][0]["value"],"React Native")

    def test_job_analysis(self):
        t=self.c.post("/api/analyze-job",json={"description":"React.js, Node.js, LangGraph, Java, Angular and Kubernetes"}).json()
        self.assertEqual(t["coverage"],50)
        self.assertIn("React.js",t["matched"])
        self.assertIn("LangGraph",t["matched"])
        self.assertIn("Kubernetes",t["needs_validation"])
        self.assertIsNone(analyze("Leadership qualities and communication")["coverage"])

    def test_project_and_bad_id(self):
        self.assertEqual(len(self.c.get("/api/projects").json()["projects"]),11)
        self.assertEqual(self.c.post("/api/chat",json={"message":"Explain architecture","project_id":"missing"}).status_code,400)
        t=self.c.post("/api/chat",json={"message":"Explain architecture","project_id":"ems"}).json()
        self.assertIn("Agora",t["answer"])

    def test_interview_submission(self):
        req={"name":"Demo Recruiter","email":"test@example.com","company":"Example","role":"Developer","consent":True}
        r=self.c.post("/api/interview-request",json=req)
        self.assertEqual(r.status_code,201)
        self.assertEqual(r.json()["notification"],"not_configured")
        self.assertEqual(self.c.post("/api/interview-request",json={**req,"consent":False}).status_code,422)
        self.assertEqual(self.c.post("/api/interview-request",json={**req,"website":"bot"}).status_code,400)

    def test_validation_and_origin(self):
        self.assertEqual(self.c.post("/api/chat",json={"message":" "}).status_code,422)
        self.assertEqual(self.c.post("/api/chat",json={"message":"x"*1201}).status_code,422)
        self.assertEqual(self.c.post("/api/chat",json={"message":"Hi"},headers={"Origin":"https://evil.example"}).status_code,403)
        self.assertEqual(self.c.post("/api/chat",json={"message":"Hi"},headers={"Origin":"http://localhost:3000"}).status_code,200)

    def test_mocked_ai_and_fallback(self):
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test","GEMINI_MODEL":"test"}):
            with patch.object(PROVIDER,"generate",return_value="Kanhaiya worked on match summaries."):
                self.assertEqual(chat("AI match summaries",[])["mode"],"gemini")
            with patch.object(PROVIDER,"generate",side_effect=RuntimeError):
                self.assertEqual(chat("AI match summaries",[])["mode"],"retrieval_fallback")

if __name__=="__main__":
    unittest.main()
