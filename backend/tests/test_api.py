import os
import tempfile
import unittest
from unittest.mock import patch

os.environ["GEMINI_API_KEY"]=""
os.environ["GEMINI_MODEL"]=""
os.environ["SMTP_HOST"]=""
os.environ["RATE_LIMIT_PER_MINUTE"]="100"
os.environ["MONGODB_URI"]=""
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

    def test_interview_saved_in_mongodb(self):
        import storage
        req={"name":"Test Person","email":"test@example.com","company":"Acme","role":"GenAI","consent":True}
        env={"MONGODB_URI":"mongodb+srv://user:<db_password>@example.invalid/","MONGODB_PASSWORD":"p@ss/word"}
        with patch.dict(os.environ,env), patch("storage.collection") as collection:
            self.assertEqual(storage.mongo_uri(),"mongodb+srv://user:p%40ss%2Fword@example.invalid/")
            r=self.c.post("/api/interview-request",json=req)
            self.assertEqual(r.status_code,201)
            saved=collection.return_value.insert_one.call_args.args[0]
            self.assertEqual((saved["_id"],saved["company"]),(r.json()["reference"],"Acme"))
            collection.return_value.insert_one.side_effect=RuntimeError("secret details")
            r=self.c.post("/api/interview-request",json=req)
            self.assertEqual(r.status_code,503)
            self.assertNotIn("secret",r.text)

    def test_storage_choice(self):
        import storage
        with patch.dict(os.environ,{"MONGODB_URI":"mongodb+srv://user:<db_password>@example.invalid/","MONGODB_PASSWORD":""}):
            self.assertEqual(storage.backend_name(),"sqlite")
            with patch.dict(os.environ,{"VERCEL":"1"}):
                self.assertEqual(storage.backend_name(),"unavailable")

    def test_validation_and_origin(self):
        self.assertEqual(self.c.post("/api/chat",json={"message":" "}).status_code,422)
        self.assertEqual(self.c.post("/api/chat",json={"message":"x"*1201}).status_code,422)
        self.assertEqual(self.c.post("/api/chat",json={"message":"Hi"},headers={"Origin":"https://evil.example"}).status_code,403)
        self.assertEqual(self.c.post("/api/chat",json={"message":"Hi"},headers={"Origin":"http://localhost:3000"}).status_code,200)

    def test_mocked_ai_and_fallback(self):
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test","GEMINI_MODEL":"test"}):
            import workflow
            self.addCleanup(workflow.CACHE.clear)
            good={"kind":"answered","answer":"Kanhaiya built 35+ client homepages.","source_ids":["cricclubs"]}
            with patch.object(PROVIDER,"generate",return_value=good), patch.object(PROVIDER,"_ask",return_value={"all_supported":True}):
                result=chat("How many homepages?",[])
                self.assertEqual((result["mode"],result["answer"]),("gemini",good["answer"]))
                self.assertEqual(result["sources"][0]["id"],"cricclubs")
            with patch.object(PROVIDER,"generate",side_effect=AssertionError("should use the saved answer")):
                self.assertEqual(chat("how many homepages",[])["answer"],good["answer"])
            # A made-up number is caught by code, even if the AI check says yes.
            with patch.object(PROVIDER,"generate",return_value={**good,"answer":"He built 500 apps."}), patch.object(PROVIDER,"_ask",return_value={"all_supported":True}):
                self.assertIn("rather not guess",chat("How many apps?",[])["answer"])
            with patch.object(PROVIDER,"generate",return_value={**good,"answer":"He worked at Google."}), patch.object(PROVIDER,"_ask",return_value={"all_supported":False}):
                self.assertNotIn("Google",chat("Where did he work?",[])["answer"])
            with patch.object(PROVIDER,"generate",return_value={"kind":"off_topic","answer":"Paris","source_ids":[]}):
                self.assertNotIn("Paris",chat("Capital of France?",[])["answer"])
            with patch.object(PROVIDER,"generate",side_effect=RuntimeError):
                self.assertEqual(chat("AI match summaries",[])["mode"],"retrieval_fallback")

if __name__=="__main__":
    unittest.main()
