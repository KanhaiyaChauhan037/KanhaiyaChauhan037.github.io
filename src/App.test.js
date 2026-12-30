import React, {useState} from "react";
import { ChakraProvider } from "@chakra-ui/react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PortfolioAI from "./components/ai/PortfolioAI";
import { requestAI } from "./components/ai/api";

jest.mock("./components/ai/api",()=>({
  API_URL:"http://localhost:8000",
  PUBLIC_RESUME:"/Kanhaiya-Chauhan-Resume.pdf",
  resumeFor:()=>({url:"/Kanhaiya-Chauhan-Resume.pdf",exact:false}),
  requestAI:jest.fn(),
}));

const close=()=>{};
function Harness(){
  const [open,setOpen]=useState(false);
  const [tab,setTab]=useState("chat");
  const closePanel=React.useCallback(()=>setOpen(false),[]);
  return <ChakraProvider><PortfolioAI open={open} tab={tab} onTab={setTab} onOpen={t=>{setTab(t);setOpen(true);}} onClose={closePanel} project={null} clearProject={close}/></ChakraProvider>;
}
beforeEach(()=>{
  window.matchMedia=()=>({matches:false,addListener:()=>{},removeListener:()=>{},addEventListener:()=>{},removeEventListener:()=>{}});
  Element.prototype.scrollIntoView=()=>{};
  requestAI.mockReset();
  requestAI.mockImplementation(async path=>{
    if(path==="/api/health")return {mode:"retrieval"};
    if(path==="/api/chat")return {answer:"Grounded portfolio answer.",mode:"retrieval",sources:[{id:"profile",title:"Professional profile",label:"Portfolio"}],actions:[]};
    if(path==="/api/analyze-job")return {coverage:50,matched:["React.js"],needs_validation:["Python"],recognized_count:2,recommended_resume:"Full Stack MERN",method:"Catalogued skill coverage, not ATS."};
    if(path==="/api/projects")return {projects:[{id:"genai",title:"AI Match Summaries",category:"Generative AI",description:"Generates summaries from scorecard data.",stack:["Generative AI"],contribution:"Feature integration.",architecture:["Scorecard","Summary"],link:null}]};
    if(path==="/api/interview-request")return {reference:"demo-123",message:"Your inquiry was recorded but not emailed."};
    throw new Error("Unexpected path");
  });
});

async function open(){
  render(<Harness/>);
  fireEvent.click(screen.getByRole("button",{name:"Open Kanhaiya AI assistant"}));
  await screen.findByText("Source-only mode");
}

test("opens assistant, sends a real API request, shows source and closes",async()=>{
  await open();
  fireEvent.change(screen.getByRole("textbox",{name:"Ask a question"}),{target:{value:"What skills?"}});
  fireEvent.click(screen.getByRole("button",{name:"Send question"}));
  expect(await screen.findByText("Grounded portfolio answer.")).toBeInTheDocument();
  expect(screen.getByText("1 portfolio source")).toBeInTheDocument();
  expect(requestAI).toHaveBeenCalledWith("/api/chat",{message:"What skills?",history:[]});
  fireEvent.click(screen.getByRole("button",{name:"Close AI assistant"}));
  expect(screen.getByRole("button",{name:"Open Kanhaiya AI assistant"})).toBeInTheDocument();
});

test("job analyzer displays coverage and explicitly uses public resume",async()=>{
  await open();
  fireEvent.click(screen.getByRole("tab",{name:"Job fit"}));
  fireEvent.change(screen.getByLabelText("Job description"),{target:{value:"React and Python skills required"}});
  fireEvent.click(screen.getByRole("button",{name:"Analyze job fit"}));
  expect(await screen.findByText("50%")).toBeInTheDocument();
  expect(screen.getByText("Python")).toBeInTheDocument();
  expect(screen.getByRole("link",{name:"Download public resume"})).toHaveAttribute("href","/Kanhaiya-Chauhan-Resume.pdf");
});

test("explores a project and sends a project-specific chat request",async()=>{
  await open();
  fireEvent.click(screen.getByRole("tab",{name:"Projects"}));
  const project=await screen.findByRole("button",{name:/AI Match Summaries/});
  fireEvent.click(project);
  expect(screen.getByText("Illustrative application flow")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button",{name:"Ask about this project"}));
  await screen.findByText("Grounded portfolio answer.");
  expect(requestAI).toHaveBeenCalledWith("/api/chat",expect.objectContaining({project_id:"genai"}));
});

test("interview form requires consent and displays the actual request receipt",async()=>{
  await open();
  fireEvent.click(screen.getByRole("tab",{name:"Interview"}));
  fireEvent.change(screen.getByLabelText("Your name"),{target:{value:"Demo Recruiter"}});
  fireEvent.change(screen.getByLabelText("Work email"),{target:{value:"recruiter@example.com"}});
  fireEvent.change(screen.getByLabelText("Company"),{target:{value:"Example"}});
  fireEvent.change(screen.getByLabelText("Role / position"),{target:{value:"Developer"}});
  expect(screen.getByRole("button",{name:"Submit interview request"})).toBeDisabled();
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(screen.getByRole("button",{name:"Submit interview request"}));
  expect(await screen.findByText("Your inquiry was recorded but not emailed.")).toBeInTheDocument();
  expect(screen.getByText("Reference: demo-123")).toBeInTheDocument();
});

test("shows clear failure if chat API is unavailable",async()=>{
  await open();
  requestAI.mockRejectedValueOnce(new Error("Backend unreachable."));
  fireEvent.click(screen.getByRole("button",{name:"What are his technical skills?"}));
  await waitFor(()=>expect(screen.getByRole("alert")).toHaveTextContent("Backend unreachable."));
});
