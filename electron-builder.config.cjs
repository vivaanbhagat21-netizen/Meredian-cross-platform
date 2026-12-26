const { build } = require("./package.json");

// Release builds point the updater at the repository that actually builds them.
const repository = process.env.GITHUB_REPOSITORY?.split("/");
module.exports = {
  ...build,
  publish: repository?.length === 2
    ? [{ provider: "github", owner: repository[0], repo: repository[1] }]
    : null
};
