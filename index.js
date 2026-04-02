const https = require("https");
const username = process.argv[2];

if (!username) {
  console.log("Please provide a GitHub username");
  process.exit(1);
}

const url = `https://api.github.com/users/${username}/events`;

https.get(url, {
  headers: {
    "User-Agent": "github-activity-cli",
    "Accept": "application/vnd.github+json"
  }
}, (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);

  res.on("end", () => {
    try {
      const events = JSON.parse(data);
      if (events.message) {
        console.log("user not found");
        return;
      }

      events.slice(0, 5).forEach(event => {
        formatEvent(event);
      });
    }
    catch (err) {
      console.log("error parsing data");
    }
  });
}).on("error", () => {
  console.log("failed to fetch data");
});

function formatEvent(event) {
  const repo = event.repo.name;

  switch (event.type) {
    case "PushEvent":
      console.log(`- Pushed ${event.payload.commits.length} commits to ${repo}`);
      break;

    case "IssuesEvent":
      console.log(`-${event.payload.action} an issue in ${repo}`);
      break;

    case "WatchEvent":
      console.log(`- Starred ${repo}`);
      break;

    case "ForkEvent":
      console.log(`- Forked ${repo}`);
      break;

    case "CreateEvent":
      console.log(`- Created ${event.payload.ref_type} in ${repo}`);
      break;

    default:
      console.log(`- Did ${event.type} in ${repo}`);
  }
}