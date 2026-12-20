import { mkdirSync, writeFileSync } from "node:fs";

const login = "shahriarpshuvo";
const query = `{ user(login: "${login}") { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { contributionCount date weekday } } } } } }`;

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
const streak = gap === -1 ? finished.length : gap;
const activeDays = counts.filter((count) => count > 0).length;
const busiest = Math.max(...weeks.map((week) => week.total));

const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const weekdays = names.map((name, index) => {
  const matching = days.filter((day) => day.weekday === index);
  return { name, average: matching.reduce((sum, day) => sum + day.contributionCount, 0) / matching.length };
});

const themes = {
  light: { page: "#ffffff", line: "#d9dce6", ink: "#14161f", soft: "#5a6072", bar: "#4a5bdc", now: "#d4303a" },
  dark: { page: "#0f1117", line: "#2a2e3b", ink: "#f2f4fa", soft: "#a2a9bd", bar: "#8593ff", now: "#ff7a80" },
};

const number = (value) => Math.round(value).toLocaleString("en-US");
const month = (date) => new Date(`${date}T00:00:00Z`).toLocaleString("en-US", { month: "short", timeZone: "UTC" });

function draw(color) {
  const stats = [
    [number(calendar.totalContributions), "contributions in a year"],
    [number(streak), "days in a row"],
    [`${activeDays} of ${days.length}`, "days with work"],
    [number(busiest), "in the busiest week"],
  ];
  const statMarkup = stats
    .map(([value, label], index) => {
      const x = 32 + index * 208;
      const divider = index ? `<line x1="${x - 20}" x2="${x - 20}" y1="32" y2="84" stroke="${color.line}"/>` : "";
      return `${divider}<text x="${x}" y="58" class="value">${value}</text><text x="${x}" y="82" class="label">${label}</text>`;
    })
    .join("");

  const base = 296;
  const height = 128;
  const step = 552 / weeks.length;
  const bars = weeks
    .map((week, index) => {
      const size = week.total ? Math.max(2, (week.total / busiest) * height) : 1;
      const fill = index === weeks.length - 1 ? color.now : color.bar;
      return `<rect x="${(32 + index * step).toFixed(1)}" y="${(base - size).toFixed(1)}" width="${(step - 2).toFixed(1)}" height="${size.toFixed(1)}" fill="${fill}"/>`;
    })
    .join("");
  const months = weeks
    .map((week, index) => ({ index, name: month(week.start), changed: index && month(week.start) !== month(weeks[index - 1].start) }))
    .filter((entry) => entry.changed && entry.index < weeks.length - 2)
    .map((entry) => `<text x="${(32 + entry.index * step).toFixed(1)}" y="316" class="tick">${entry.name}</text>`)
    .join("");

  const most = Math.max(...weekdays.map((day) => day.average));
  const rows = weekdays
    .map((day, index) => {
      const y = 168 + index * 19;
      const width = Math.max(2, (day.average / most) * 136);
      return `<text x="640" y="${y + 10}" class="tick">${day.name}</text><rect x="676" y="${y}" width="${width.toFixed(1)}" height="12" fill="${color.bar}"/><text x="${(684 + width).toFixed(1)}" y="${y + 10}" class="tick">${number(day.average)}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="340" viewBox="0 0 880 340" role="img" aria-label="${number(calendar.totalContributions)} GitHub contributions in the last year, with a streak of ${streak} days">
<style>text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;fill:${color.ink}}.value{font-size:26px;font-weight:700}.label{font-size:13px;fill:${color.soft}}.title{font-size:13px;font-weight:600}.tick{font-size:11px;fill:${color.soft}}</style>
<rect x=".5" y=".5" width="879" height="339" fill="${color.page}" stroke="${color.line}"/>
${statMarkup}
<line x1="0" x2="880" y1="108" y2="108" stroke="${color.line}"/>
<text x="32" y="140" class="title">Contributions per week</text>
<rect x="446" y="131" width="10" height="10" fill="${color.now}"/><text x="462" y="140" class="tick">This week so far</text>
${bars}
<line x1="32" x2="584" y1="${base + .5}" y2="${base + .5}" stroke="${color.line}"/>
${months}
<line x1="612" x2="612" y1="108" y2="340" stroke="${color.line}"/>
<text x="640" y="140" class="title">Average per weekday</text>
${rows}
</svg>
`;
}

mkdirSync("assets", { recursive: true });
for (const [name, color] of Object.entries(themes)) writeFileSync(`assets/dashboard-${name}.svg`, draw(color));
console.log({ total: calendar.totalContributions, streak, activeDays, busiest });
