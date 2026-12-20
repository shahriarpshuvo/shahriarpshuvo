import { readFileSync, writeFileSync } from "node:fs";

const login = "shahriarpshuvo";
const site = "https://shuvo.dev";
const { fonts, widths } = JSON.parse(readFileSync("source/type.json", "utf8"));
const companies = JSON.parse(readFileSync("source/companies.json", "utf8"));
const icons = JSON.parse(readFileSync("source/icons.json", "utf8"));
const hero = readFileSync("source/hero.jpg").toString("base64");
const logo = readFileSync("source/logo.svg", "utf8");

const themes = {
  light: { page: "#fdfdf8", line: "#c9cab6", ink: "#14150f", soft: "#5a5c4a", bar: "#76840f", now: "#d95f0a", chip: "#f1f3dc", accent: "#5f6b0a" },
  dark: { page: "#14150f", line: "#45473a", ink: "#f0f0ef", soft: "#aaab9e", bar: "#dcee62", now: "#f2751a", chip: "#24261a", accent: "#e7f872" },
};

const projects = [
  ["mindantic/localrun", "localrun", "Runs local projects on real .test addresses with HTTPS that just works.", "TypeScript", "#3178c6"],
  ["mindantic/build-skill", "build-skill", "Takes a project from spec to QA in Claude Code, with gates for detail and handoff.", "Claude Code", "#d97757"],
  ["mindantic/kuma", "kuma", "Watches your AI coding sessions from the menu bar and reads you short briefings.", "Swift", "#f05138"],
  ["mindantic/vercel-mauth", "vercel-mauth", "Several Vercel accounts on one machine, with the right one picked per project.", "JavaScript", "#e0b50f"],
  [`${login}/obsidian-excalidraw-journal`, "excalidraw-journal", "Paged notebooks for Excalidraw drawings in Obsidian, in one script.", "Obsidian", "#8b6cef"],
  ["mindantic/claude-plugins", "claude-plugins", "A plugin marketplace for Claude Code, from writing to outreach.", "Claude Code", "#d97757"],
];

const links = [
  ["website", "Website", "l:globe", site],
  ["blog", "Blog", "l:pen-line", `${site}/blogs`],
  ["linkedin", "LinkedIn", "linkedin", `https://www.linkedin.com/in/${login}`],
  ["x", "X", "x", `https://x.com/${login}`],
];

const tools = [
  ["typescript", "TypeScript", "#3178c6"], ["react", "React", "#149eca"], ["nextdotjs", "Next.js"], ["tailwindcss", "Tailwind CSS", "#06b6d4"],
  ["nodedotjs", "Node.js", "#5fa04e"], ["swift", "Swift", "#f05138"], ["python", "Python", "#3776ab"], ["figma", "Figma", "#f24e1e"],
  ["claude", "Claude", "#d97757"], ["modelcontextprotocol", "MCP"],
];

const number = (value) => Math.round(value).toLocaleString("en-US");
const escape = (text) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const measure = (text, size, face) => [...text].reduce((sum, c) => sum + (widths[face][c] ?? 0.6), 0) * size;

function wrap(text, size, face, limit) {
  const lines = [""];
  for (const word of text.split(" ")) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (measure(next, size, face) > limit && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}

function svg(width, height, label, faces, content) {
  const families = faces.map((face) => `@font-face{font-family:"p-${face}";src:url(data:font/woff2;base64,${fonts[face]})}.${face}{font-family:"p-${face}",${face === "serif" ? "Georgia,serif" : "-apple-system,Segoe UI,sans-serif"}}`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escape(label)}"><style>${families.join("")}</style>${content}</svg>\n`;
}

const text = (x, y, size, face, fill, value, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" class="${face}" fill="${fill}" ${extra}>${escape(value)}</text>`;
const frame = (width, height, color) => `<rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="10" fill="${color.page}" stroke="${color.line}" stroke-dasharray="4 3"/>`;

function icon(name, x, y, size, color) {
  const place = `<g transform="translate(${x} ${y}) scale(${size / 24})"`;
  return name.startsWith("l:")
    ? `${place} fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</g>`
    : `${place} fill="${color}"><path d="${icons[name]}"/></g>`;
}

function save(name, draw) {
  for (const [theme, color] of Object.entries(themes)) writeFileSync(`assets/${name}-${theme}.svg`, draw(color));
}

function drawHeader(width, height, small) {
  const left = small ? 24 : 40;
  const places = [["agora", "Agora", "#00c2ff"], ["tiger", "TigerData", "#e7f872"], ["sharetrip", "ShareTrip", "#1882ff"]];
  const top = small ? 280 : 246;
  let x = left;
  let previous = "";
  if (!small) {
    previous = text(x, top + 18, 15, "sans", "#d5d6ce", "Previously at");
    x += measure("Previously at", 15, "sans") + 10;
  }
  for (const [mark, name, tint] of places) {
    const [box, shape] = companies[mark];
    const size = measure(name, 14, "bold") + 45;
    previous += `<rect x="${x.toFixed(1)}" y="${top - 2}" width="${size.toFixed(1)}" height="30" rx="6" fill="#14150f"/><svg x="${(x + 10).toFixed(1)}" y="${top + 4}" width="18" height="18" viewBox="${box}" fill="${tint}">${shape}</svg>${text((x + 35).toFixed(1), top + 18, 14, "bold", "#ffffff", name)}`;
    x += size + 8;
  }
  const lines = small
    ? [["serif", 30, "#ffffff", 124, "Shahriar P. Shuvo"], ["sans", 16, "#e6e7df", 158, "I blend design, engineering and AI"], ["sans", 16, "#e6e7df", 180, "into products people like to use."], ["sans", 14, "#b9bab0", 214, "Founder and CEO of UpLayer"], ["sans", 14, "#b9bab0", 234, "Senior frontend engineer, Dhaka"], ["sans", 14, "#b9bab0", 254, "Contributor to Diabic, ShotMark and Pairceive"]]
    : [["serif", 46, "#ffffff", 136, "Shahriar P. Shuvo"], ["sans", 19, "#e6e7df", 170, "I blend design, engineering and AI into products people like to use."], ["sans", 15, "#b9bab0", 200, "Founder and CEO of UpLayer, senior frontend engineer in Dhaka, Bangladesh"], ["sans", 15, "#b9bab0", 222, "Contributor to Diabic, ShotMark and Pairceive"]];
  return svg(width, height, "Shahriar P. Shuvo. I blend design, engineering and AI into products people like to use.", ["serif", "sans", "bold"], `
<style>.fog{animation:drift 26s ease-in-out infinite alternate}.late{animation-duration:38s;animation-direction:alternate-reverse}@keyframes drift{from{transform:translateX(-90px)}to{transform:translateX(120px)}}@media(prefers-reduced-motion:reduce){.fog{animation:none}}</style>
<defs><clipPath id="edge"><rect width="${width}" height="${height}" rx="12"/></clipPath><linearGradient id="shade" x2="1"><stop stop-color="#14150f" stop-opacity=".62"/><stop offset="1" stop-color="#14150f" stop-opacity=".08"/></linearGradient><radialGradient id="mist"><stop stop-color="#f4f5ee" stop-opacity=".2"/><stop offset="1" stop-color="#f4f5ee" stop-opacity="0"/></radialGradient><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e7f872" stroke-opacity=".12" stroke-dasharray="3 3"/></pattern></defs>
<g clip-path="url(#edge)"><rect width="${width}" height="${height}" fill="#14150f"/><image href="data:image/jpeg;base64,${hero}" width="${width}" height="${height}" preserveAspectRatio="xMaxYMid slice"/>
<ellipse class="fog" cx="${width * 0.72}" cy="${height * 0.62}" rx="260" ry="70" fill="url(#mist)"/><ellipse class="fog late" cx="${width * 0.4}" cy="${height * 0.84}" rx="300" ry="60" fill="url(#mist)"/>
<rect width="${width}" height="${height}" fill="url(#shade)"/><rect width="${width}" height="${height}" fill="url(#grid)"/><rect y="${height - 4}" width="${width}" height="4" fill="#e7f872"/></g>
<g transform="translate(${left - 2} ${small ? 36 : 38})">${logo}</g>
${lines.map(([face, size, fill, y, value]) => text(left, y, size, face, fill, value)).join("")}${previous}`);
}

function drawButton(color, label, name, tint, solid) {
  const size = measure(label, 15, "bold");
  const width = Math.ceil(size + 50);
  const front = solid ? "#14150f" : color.ink;
  const back = solid ? `<rect width="${width}" height="38" rx="8" fill="#e7f872"/>` : `<rect x=".5" y=".5" width="${width - 1}" height="37" rx="8" fill="${color.chip}" stroke="${color.line}" stroke-dasharray="4 3"/>`;
  return svg(width + 2, 46, label, ["bold"], `${back}${icon(name, 13, 11, 16, tint ?? front)}${text(37, 24, 15, "bold", front, label)}`);
}

function drawPost(color, post) {
  const lines = wrap(post.title, 20, "serif", 364).slice(0, 3);
  const meta = [post.date, post.minutes && `${post.minutes} min read`].filter(Boolean).join(", ");
  const views = `${number(post.views)} views`;
  return svg(416, 174, `${post.title}, ${views}`, ["serif", "sans", "bold"], `${frame(409, 164, color)}${text(24, 36, 13, "sans", color.soft, meta)}${lines.map((line, index) => text(24, 66 + index * 26, 20, "serif", color.ink, line)).join("")}${icon("l:eye", 24, 127, 16, color.accent)}${text(47, 140, 14, "bold", color.accent, views)}<circle cx="371" cy="135" r="15" fill="${color.chip}"/>${icon("l:arrow-up-right", 363, 127, 16, color.ink)}`);
}

function drawProject(color, [, name, about, kind, tint]) {
  const lines = wrap(about, 15, "sans", 364).slice(0, 2);
  return svg(416, 146, `${name}: ${about}`, ["serif", "sans"], `${frame(409, 136, color)}${text(24, 40, 19, "serif", color.ink, name)}${lines.map((line, index) => text(24, 66 + index * 21, 15, "sans", color.soft, line)).join("")}<circle cx="29" cy="112" r="5" fill="${tint}"/>${text(42, 117, 13, "sans", color.soft, kind)}${icon("l:arrow-up-right", 369, 26, 16, color.soft)}`);
}

function drawDashboard(color, data) {
  const width = 846;
  const height = 348;
  const left = 32;
  const stats = [
    [number(data.total), "contributions in a year"],
    [number(data.streak), "days in a row"],
    [`${data.active} of ${data.days}`, "days with work"],
    [number(data.busiest), "in the busiest week"],
  ];
  const statMarkup = stats
    .map(([value, label], index) => {
      const x = left + index * 200;
      const y = 60;
      return text(x, y, 30, "serif", index ? color.ink : color.accent, value) + text(x, y + 24, 14, "sans", color.soft, label);
    })
    .join("");
  const cut = 112;
  const plot = 528;
  const base = cut + 184;
  const tall = 124;
  const step = plot / data.weeks.length;
  const bars = data.weeks
    .map((week, index) => {
      const size = week.total ? Math.max(2, (week.total / data.busiest) * tall) : 1;
      const fill = index === data.weeks.length - 1 ? color.now : color.bar;
      return `<rect x="${(left + index * step).toFixed(1)}" y="${(base - size).toFixed(1)}" width="${(step - 2).toFixed(1)}" height="${size.toFixed(1)}" rx="1" fill="${fill}"/>`;
    })
    .join("");
  const months = data.weeks
    .map((week, index) => ({ index, name: month(week.start), changed: index && month(week.start) !== month(data.weeks[index - 1].start) }))
    .filter((entry) => entry.changed && entry.index < data.weeks.length - 2)
    .map((entry) => text((left + entry.index * step).toFixed(1), base + 22, 12, "sans", color.soft, entry.name))
    .join("");
  const side = 620;
  const first = cut + 46;
  const most = Math.max(...data.weekdays.map((day) => day.average));
  const rows = data.weekdays
    .map((day, index) => {
      const y = first + index * 21;
      const size = Math.max(2, (day.average / most) * 118);
      return `${text(side, y + 11, 12, "sans", color.soft, day.name)}<rect x="${side + 38}" y="${y}" width="${size.toFixed(1)}" height="13" rx="2" fill="${color.bar}"/>${text((side + 46 + size).toFixed(1), y + 11, 12, "sans", color.ink, number(day.average))}`;
    })
    .join("");
  const legend = left + plot - 106;
  const rule = `stroke="${color.line}" stroke-dasharray="4 3"`;
  return svg(width, height, `${stats[0][0]} GitHub contributions in the last year, with a streak of ${data.streak} days`, ["serif", "sans", "bold"], `${frame(width, height, color)}${statMarkup}
<line x1="0" x2="${width}" y1="${cut}" y2="${cut}" ${rule}/>${text(left, cut + 31, 14, "bold", color.ink, "Contributions per week")}<rect x="${legend}" y="${cut + 21}" width="10" height="10" rx="2" fill="${color.now}"/>${text(legend + 16, cut + 30, 12, "sans", color.soft, "This week so far")}${bars}<line x1="${left}" x2="${left + plot}" y1="${base + 0.5}" y2="${base + 0.5}" stroke="${color.line}"/>${months}
<line x1="590" x2="590" y1="${cut}" y2="${height}" ${rule}/>${text(side, cut + 31, 14, "bold", color.ink, "Average per weekday")}${rows}`);
}

function drawSmallDashboard(color, data) {
  const width = 360;
  const height = 172;
  const left = 18;
  const base = 142;
  const tall = 44;
  const rule = `stroke="${color.line}" stroke-dasharray="4 3"`;
  const stats = [
    [number(data.total), "in a year", 0],
    [number(data.streak), "day streak", 92],
    [number(data.active), "active days", 172],
    [number(data.busiest), "best week", 258],
  ];
  const statMarkup = stats
    .map(([value, label, x], index) => text(left + x, 31, 18, "serif", index ? color.ink : color.accent, value) + text(left + x, 47, 12, "sans", color.soft, label))
    .join("");
  const step = 196 / data.weeks.length;
  const bars = data.weeks
    .map((week, index) => {
      const size = week.total ? Math.max(2, (week.total / data.busiest) * tall) : 1;
      const fill = index === data.weeks.length - 1 ? color.now : color.bar;
      return `<rect x="${(left + index * step).toFixed(1)}" y="${(base - size).toFixed(1)}" width="${(step - 1).toFixed(1)}" height="${size.toFixed(1)}" fill="${fill}"/>`;
    })
    .join("");
  const months = data.weeks
    .map((week, index) => ({ index, name: month(week.start), changed: index && month(week.start) !== month(data.weeks[index - 1].start) }))
    .filter((entry) => entry.changed && entry.index < data.weeks.length - 5)
    .filter((entry, index) => index % 3 === 0)
    .map((entry) => text((left + entry.index * step).toFixed(1), base + 15, 11, "sans", color.soft, entry.name))
    .join("");
  const most = Math.max(...data.weekdays.map((day) => day.average));
  const days = data.weekdays
    .map((day, index) => {
      const x = 246 + index * 14;
      const size = Math.max(2, (day.average / most) * tall);
      return `<rect x="${x}" y="${(base - size).toFixed(1)}" width="10" height="${size.toFixed(1)}" rx="1" fill="${color.bar}"/>${text(x + 5, base + 15, 11, "sans", color.soft, day.name[0], 'text-anchor="middle"')}`;
    })
    .join("");
  return svg(width, height, `${stats[0][0]} GitHub contributions in the last year, with a streak of ${data.streak} days`, ["serif", "sans", "bold"], `${frame(width, height, color)}${statMarkup}
<line x1="0" x2="${width}" y1="60" y2="60" ${rule}/><line x1="230" x2="230" y1="60" y2="${height}" ${rule}/>
${text(left, 81, 12, "bold", color.ink, "Per week")}<rect x="143" y="72" width="9" height="9" rx="2" fill="${color.now}"/>${text(157, 81, 11, "sans", color.soft, "This week")}${bars}${months}${text(246, 81, 12, "bold", color.ink, "Per weekday")}${days}`);
}

const month = (date) => new Date(`${date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

async function loadActivity() {
  const query = `{ user(login: "${login}") { followers { totalCount } contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount date weekday } } } } } }`;
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query }),
  });
  const body = await response.json();
  if (!body.data?.user) throw new Error(JSON.stringify(body));
  const calendar = body.data.user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks.flatMap((week) => week.contributionDays);
  const weeks = calendar.weeks.map((week) => ({
    start: week.contributionDays[0].date,
    total: week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
  }));
  const counts = days.map((day) => day.contributionCount);
  const finished = counts.at(-1) === 0 ? counts.slice(0, -1) : counts;
  const gap = finished.toReversed().findIndex((count) => count === 0);
  return {
    followers: body.data.user.followers.totalCount,
    total: calendar.totalContributions,
    streak: gap === -1 ? finished.length : gap,
    active: counts.filter((count) => count > 0).length,
    days: days.length,
    busiest: Math.max(...weeks.map((week) => week.total)),
    weeks,
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name, index) => {
      const matching = days.filter((day) => day.weekday === index);
      return { name, average: matching.reduce((sum, day) => sum + day.contributionCount, 0) / matching.length };
    }),
  };
}

const decode = (value) => value.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

async function read(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.text();
}

async function loadPosts() {
  const map = await read(`${site}/sitemap.xml`);
  const slugs = [...map.matchAll(/\/blogs\/([^<]+)<\/loc>/g)].map((match) => match[1]);
  const ranked = await Promise.all(slugs.map(async (slug) => ({ slug, views: JSON.parse(await read(`${site}/api/views?slug=${slug}`)).count ?? 0 })));
  const popular = ranked.sort((a, b) => b.views - a.views).slice(0, 6);
  if (popular.length < 6) throw new Error("The blog returned fewer than 6 posts");
  return Promise.all(
    popular.map(async (post) => {
      const page = (await read(`${site}/blogs/${post.slug}`)).replace(/<!-- -->/g, "");
      const title = page.match(/<title>(.*?)<\/title>/)?.[1];
      if (!title) throw new Error(`No title for ${post.slug}`);
      return { ...post, title: decode(title).replace(/ \| Shahriar.*$/, ""), date: page.match(/\d{2} [A-Z][a-z]{2}, \d{4}/)?.[0].replace(/^0/, "").replace(",", ""), minutes: page.match(/(\d+)\s*min read/i)?.[1] };
    }),
  );
}

const picture = (name, width, alt) => `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" width="${width}" alt="${escape(alt)}"></picture>`;
const card = (name, url, alt) => `<a href="${url}">${picture(name, 416, alt)}</a>`;
const section = (readme, name, content) => readme.replace(new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`), (_, open, close) => `${open}\n${content}\n${close}`);

writeFileSync("assets/header.svg", drawHeader(846, 300, false));
writeFileSync("assets/header-small.svg", drawHeader(412, 332, true));
for (const [name, label, mark] of links) save(`link-${name}`, (color) => drawButton(color, label, mark, name === "linkedin" ? "#378fe9" : undefined));
save("link-star", (color) => drawButton(color, "Star Tymbloc", "l:star", undefined, true));
for (const [name, label, tint] of tools) save(`tool-${name}`, (color) => drawButton(color, label, name, tint));
projects.forEach((project, index) => save(`project-${index + 1}`, (color) => drawProject(color, project)));

const activity = await loadActivity();
save("dashboard", (color) => drawDashboard(color, activity));
save("dashboard-small", (color) => drawSmallDashboard(color, activity));
save("link-followers", (color) => drawButton(color, `${number(activity.followers)} followers`, "l:users"));

let readme = readFileSync("README.md", "utf8");
readme = section(readme, "projects", projects.map(([repo, name, about], index) => card(`project-${index + 1}`, `https://github.com/${repo}`, `${name}: ${about}`)).join("\n"));
try {
  const posts = await loadPosts();
  posts.forEach((post, index) => save(`post-${index + 1}`, (color) => drawPost(color, post)));
  readme = section(readme, "posts", posts.map((post, index) => card(`post-${index + 1}`, `${site}/blogs/${post.slug}`, `${post.title}, ${number(post.views)} views`)).join("\n"));
  console.log(posts.map((post) => `${post.views} ${post.title}`).join("\n"));
} catch (error) {
  console.warn(`Kept the old blog cards: ${error.message}`);
}
writeFileSync("README.md", readme);
console.log({ total: activity.total, streak: activity.streak, active: activity.active, followers: activity.followers });
