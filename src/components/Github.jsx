import { useEffect, useMemo, useState } from "react";
import { useColorMode } from "@chakra-ui/react";
import GitHubCalendar from "react-github-calendar";
import { FiArrowUpRight } from "react-icons/fi";
import Reveal from "./Reveal";

const GITHUB_USER = "KanhaiyaChauhan037";
const FALLBACK_STATS = {
  name: "Kanhaiya Chauhan",
  bio: "Software Developer at CricClubs",
  location: "Hyderabad, Telangana",
  avatar: "https://avatars.githubusercontent.com/u/105916244?v=4",
  publicRepos: 74,
  followers: 178,
  following: 104,
  stars: 58,
  forks: 8,
  since: "2022",
  languages: [
    { name: "JavaScript", count: 48 },
    { name: "HTML", count: 7 },
    { name: "TypeScript", count: 3 },
    { name: "CSS", count: 2 },
    { name: "Vue", count: 1 },
  ],
};

const CALENDAR_YEAR = 2022;
const CALENDAR_THEME = {
  light: { level0: "#efe6ea", level1: "#fed7aa", level2: "#fb923c", level3: "#ea580c", level4: "#9a3412" },
  dark: { level0: "#2a2030", level1: "#6b2c12", level2: "#b4430f", level3: "#f97316", level4: "#fdba74" },
};
const STATS = [["Repositories", "publicRepos"], ["Followers", "followers"], ["Following", "following"], ["Stars", "stars"], ["Forks", "forks"]];

function Github() {
  const { colorMode } = useColorMode();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStats() {
      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${GITHUB_USER}`, {
            signal: controller.signal,
          }),
          fetch(
            `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`,
            { signal: controller.signal }
          ),
        ]);

        if (!userRes.ok || !reposRes.ok) {
          throw new Error("GitHub API unavailable");
        }

        const user = await userRes.json();
        const repos = await reposRes.json();
        const languages = {};

        repos.forEach((repo) => {
          if (repo.language) {
            languages[repo.language] = (languages[repo.language] || 0) + 1;
          }
        });

        setStats({
          name: user.name || GITHUB_USER,
          bio: user.bio || "Full Stack Developer",
          location: user.location || "India",
          avatar: user.avatar_url,
          publicRepos: user.public_repos,
          followers: user.followers,
          following: user.following,
          stars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
          forks: repos.reduce((sum, repo) => sum + repo.forks_count, 0),
          since: new Date(user.created_at).getFullYear().toString(),
          languages: Object.entries(languages)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5),
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          setStats(FALLBACK_STATS);
        }
      }
    }

    loadStats();
    return () => controller.abort();
  }, []);

  const languageTotal = useMemo(
    () =>
      (stats?.languages || []).reduce((sum, language) => sum + language.count, 0),
    [stats]
  );

  return (
    <section id="github" className="section glow-left">
      <div className="wrap">
        <div className="gh-head">
          <Reveal as="h2">GitHub</Reveal>
          <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">@{GITHUB_USER}<FiArrowUpRight aria-hidden /></a>
        </div>
        <Reveal className="card gh-calendar">
          <GitHubCalendar username={GITHUB_USER} year={CALENDAR_YEAR} blockSize={18} blockMargin={4} blockRadius={4} fontSize={14} colorScheme={colorMode} theme={CALENDAR_THEME[colorMode]} />
        </Reveal>
        <div className="gh-grid">
          <Reveal as="dl" className="card gh-stats">
            {STATS.map(([label, key]) => (
              <div key={key}><dt>{label}</dt><dd>{stats ? stats[key] : "–"}</dd></div>
            ))}
          </Reveal>
          <Reveal className="card gh-langs" delay={0.08}>
            <h3>Top languages</h3>
            <ul>
              {(stats?.languages || []).map((language) => {
                const percent = Math.round((language.count / languageTotal) * 100);
                return (
                  <li key={language.name}>
                    <span>{language.name}</span>
                    <b><i style={{ width: `${percent}%` }} /></b>
                    <span>{percent}%</span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Github;
