import { runAllScrapers } from "../lib/scraper";

async function main() {
  const results = await runAllScrapers({ trigger: "cli" });
  console.log(JSON.stringify(results, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => process.exit(0));
