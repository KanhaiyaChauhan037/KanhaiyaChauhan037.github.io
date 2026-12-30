const configuredUrl = (process.env.REACT_APP_AI_API_URL || "").trim().replace(/\/+$/, "");
export const API_URL = configuredUrl || (process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test" ? "http://localhost:8000" : "");
export const PUBLIC_RESUME = (process.env.PUBLIC_URL || "") + "/Kanhaiya-Chauhan-Resume.pdf";
// Set these PUBLIC URLs only after you have intentionally published the respective resumes.
const roleResumes = {
  "React Native": process.env.REACT_APP_RESUME_REACT_NATIVE_URL,
  "Full Stack MERN": process.env.REACT_APP_RESUME_MERN_URL,
  "Full Stack + GenAI": process.env.REACT_APP_RESUME_GENAI_URL || PUBLIC_RESUME,
};
export function resumeFor(role) {
  const candidate = roleResumes[role];
  const url = candidate && (/^https:\/\//i.test(candidate) || /^\/(?!\/)/.test(candidate)) ? candidate : PUBLIC_RESUME;
  return { url, exact: Boolean(candidate && url === candidate) };
}
export async function requestAI(path, payload) {
  if (!API_URL) throw new Error("The AI backend has not been configured yet. You can still access the portfolio resume and contact information.");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 65000);
  try {
    const response = await fetch(API_URL + path, {
      method: payload === undefined ? "GET" : "POST",
      ...(payload === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }),
      signal: controller.signal,
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(typeof data.detail === "string" ? data.detail : "The request could not be completed. Check the form and try again.");
    }
    return await response.json();
  } catch (e) {
    if (e.name === "AbortError") throw new Error("The assistant took too long to respond. Please try again.");
    if (e instanceof TypeError) throw new Error("The backend is unreachable. Please try again or contact Kanhaiya directly.");
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
