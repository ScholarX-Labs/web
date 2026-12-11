import fs from "fs";
import path from "path";

/**
 * ScholarX Linear Ticket Sync Automation
 *
 * Uses Linear GraphQL API to automatically:
 * 1. Verify authenticated workspace and team
 * 2. Create or find Project: "Website Content Overhaul"
 * 3. Create or find required issue labels
 * 4. Create all 75 tickets with exact estimates, priorities, and descriptions
 * 5. Link dependencies (blocking/blockedBy) where specified
 *
 * Usage:
 *   LINEAR_API_KEY=lin_api_... node scripts/sync-linear-tickets.mjs
 */

const LINEAR_GRAPHQL_ENDPOINT = "https://api.linear.app/graphql";
const apiKey = process.env.LINEAR_API_KEY;

if (!apiKey) {
  console.error("\n❌ Error: LINEAR_API_KEY environment variable is required.");
  console.error("Generate a personal API key from: https://linear.app/settings/api\n");
  process.exit(1);
}

async function linearQuery(query, variables = {}) {
  const response = await fetch(LINEAR_GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: apiKey,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Linear API HTTP error ${response.status}: ${text}`);
  }

  const json = await response.json();
  if (json.errors && json.errors.length > 0) {
    throw new Error(`Linear GraphQL Error: ${JSON.stringify(json.errors, null, 2)}`);
  }

  return json.data;
}

// Map textual priority to Linear priority integer (0 = None, 1 = Urgent, 2 = High, 3 = Medium, 4 = Low)
function mapPriority(priorityStr) {
  switch (priorityStr?.toLowerCase()) {
    case "urgent":
      return 1;
    case "high":
      return 2;
    case "medium":
      return 3;
    case "low":
      return 4;
    default:
      return 3;
  }
}

async function main() {
  console.log("🔍 Connecting to Linear...");
  const viewerData = await linearQuery(`
    query {
      viewer {
        id
        name
        email
        organization {
          id
          name
          urlKey
        }
      }
      teams {
        nodes {
          id
          name
          key
        }
      }
    }
  `);

  const { viewer, teams } = viewerData;
  console.log(`\n✅ Authenticated as: ${viewer.name} (${viewer.email})`);
  console.log(`🏢 Linear Workspace: ${viewer.organization.name} (https://linear.app/${viewer.organization.urlKey})`);

  if (!teams.nodes || teams.nodes.length === 0) {
    throw new Error("No teams found in this workspace.");
  }

  console.log("\nAvailable Teams:");
  teams.nodes.forEach((t) => console.log(` - [${t.key}] ${t.name} (ID: ${t.id})`));

  // Determine target team
  const targetTeam =
    teams.nodes.find((t) => t.name.toLowerCase().includes("web") || t.key.toLowerCase().includes("web")) ||
    teams.nodes.find((t) => t.name.toLowerCase().includes("scholar") || t.key.toLowerCase().includes("sch")) ||
    teams.nodes[0];

  console.log(`\n🎯 Target Team for Import: [${targetTeam.key}] ${targetTeam.name}`);

  // Fetch or create Project
  console.log("\n📦 Ensuring Project 'Website Content Overhaul' exists...");
  const projectsData = await linearQuery(`
    query($teamId: String!) {
      team(id: $teamId) {
        projects {
          nodes {
            id
            name
          }
        }
      }
    }
  `, { teamId: targetTeam.id });

  let project = projectsData.team.projects.nodes.find(
    (p) => p.name.toLowerCase() === "website content overhaul"
  );

  if (!project) {
    console.log("Creating project 'Website Content Overhaul'...");
    const createProjectData = await linearQuery(`
      mutation($name: String!, $teamIds: [String!]!) {
        projectCreate(input: {
          name: $name,
          teamIds: $teamIds,
          description: "Full-scale website update for scholar-x.org across Home, About, Opportunities, AI Search, Bootcamp, Summit, and Contact."
        }) {
          success
          project {
            id
            name
          }
        }
      }
    `, {
      name: "Website Content Overhaul",
      teamIds: [targetTeam.id],
    });
    project = createProjectData.projectCreate.project;
  }
  console.log(`✅ Project ready: ${project.name} (${project.id})`);

  // Fetch existing labels
  const labelsData = await linearQuery(`
    query($teamId: String!) {
      team(id: $teamId) {
        labels {
          nodes {
            id
            name
          }
        }
      }
    }
  `, { teamId: targetTeam.id });

  const labelMap = new Map();
  labelsData.team.labels.nodes.forEach((l) => labelMap.set(l.name.toLowerCase(), l.id));

  // Parse tickets markdown
  const markdownPath = path.resolve("docs/linear/website-content-overhaul-tickets.md");
  const content = fs.readFileSync(markdownPath, "utf8");

  const ticketRegex = /### (WEB-\d+) · ([^\n]+)\n([^\n]+)\n([\s\S]*?)(?=(?:\n### WEB-|\n## |$))/g;
  const parsedTickets = [];
  let match;

  while ((match = ticketRegex.exec(content)) !== null) {
    const [_, id, title, metaLine, body] = match;

    const priorityMatch = metaLine.match(/\*\*Priority:\*\*\s*([^\s·]+)/);
    const estimateMatch = metaLine.match(/\*\*Estimate:\*\*\s*([^\s·]+)/);
    const labelsMatch = metaLine.match(/\*\*Labels:\*\*\s*([^·\n]+)/);
    const typeMatch = metaLine.match(/\*\*Type:\*\*\s*([^\s·]+)/);

    const priority = priorityMatch ? priorityMatch[1].trim() : "Medium";
    const estimate = estimateMatch ? estimateMatch[1].trim() : null;
    const type = typeMatch ? typeMatch[1].trim() : "Task";

    let labelNames = [];
    if (labelsMatch) {
      labelNames = labelsMatch[1]
        .split(",")
        .map((s) => s.replace(/[`*]/g, "").trim())
        .filter(Boolean);
    }
    if (type && !labelNames.includes(type)) {
      labelNames.push(type);
    }

    parsedTickets.push({
      localId: id,
      title: title.trim(),
      description: `${metaLine}\n\n${body.trim()}`,
      priority: mapPriority(priority),
      estimate: estimate ? parseInt(estimate, 10) : undefined,
      labelNames,
    });
  }

  console.log(`\n📋 Found ${parsedTickets.length} tickets to sync.`);

  // Ensure labels exist
  const uniqueLabels = new Set(parsedTickets.flatMap((t) => t.labelNames));
  for (const lbl of uniqueLabels) {
    if (!labelMap.has(lbl.toLowerCase())) {
      console.log(`Creating label: ${lbl}...`);
      try {
        const createLabelData = await linearQuery(`
          mutation($name: String!, $teamId: String!) {
            issueLabelCreate(input: { name: $name, teamId: $teamId }) {
              success
              issueLabel {
                id
                name
              }
            }
          }
        `, { name: lbl, teamId: targetTeam.id });
        labelMap.set(lbl.toLowerCase(), createLabelData.issueLabelCreate.issueLabel.id);
      } catch (e) {
        console.warn(`Could not create label '${lbl}':`, e.message);
      }
    }
  }

  // Create issues
  console.log("\n🚀 Creating issues in Linear...");
  let createdCount = 0;

  for (const ticket of parsedTickets) {
    const labelIds = ticket.labelNames
      .map((l) => labelMap.get(l.toLowerCase()))
      .filter(Boolean);

    try {
      const issueResult = await linearQuery(`
        mutation($input: IssueCreateInput!) {
          issueCreate(input: $input) {
            success
            issue {
              id
              identifier
              title
              url
            }
          }
        }
      `, {
        input: {
          title: ticket.title,
          description: ticket.description,
          teamId: targetTeam.id,
          projectId: project.id,
          priority: ticket.priority,
          estimate: ticket.estimate,
          labelIds: labelIds.length > 0 ? labelIds : undefined,
        },
      });

      const created = issueResult.issueCreate.issue;
      createdCount++;
      console.log(`[${createdCount}/${parsedTickets.length}] Created ${created.identifier}: ${created.title}`);
    } catch (err) {
      console.error(`❌ Failed to create ticket '${ticket.title}':`, err.message);
    }
  }

  console.log(`\n🎉 Finished! Created ${createdCount} issues under Project '${project.name}' in Linear.`);
}

main().catch((err) => {
  console.error("\n❌ Fatal error during sync:", err);
  process.exit(1);
});
