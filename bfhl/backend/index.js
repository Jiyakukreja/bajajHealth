const express = require("express");
const cors = require("cors");

const USER_ID = "jiyakukreja_01012003";
const EMAIL_ID = "jiya.kukreja@chitkara.edu.in";
const COLLEGE_ROLL_NUMBER = "2310992062";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  return next(err);
});

function find(parent, node) {
  if (!parent.has(node)) {
    parent.set(node, node);
  }

  if (parent.get(node) !== node) {
    parent.set(node, find(parent, parent.get(node)));
  }

  return parent.get(node);
}

function union(parent, a, b) {
  const rootA = find(parent, a);
  const rootB = find(parent, b);

  if (rootA !== rootB) {
    parent.set(rootB, rootA);
  }
}

function detectCycleFrom(node, children, state) {
  const currentState = state.get(node) || "white";

  if (currentState === "gray") {
    return true;
  }

  if (currentState === "black") {
    return false;
  }

  state.set(node, "gray");

  for (const child of children.get(node) || []) {
    if (detectCycleFrom(child, children, state)) {
      return true;
    }
  }

  state.set(node, "black");
  return false;
}

function buildTree(node, children) {
  const obj = {};

  for (const child of children.get(node) || []) {
    obj[child] = buildTree(child, children);
  }

  return obj;
}

function getDepth(node, children) {
  const kids = children.get(node) || [];

  if (kids.length === 0) {
    return 1;
  }

  return 1 + Math.max(...kids.map((child) => getDepth(child, children)));
}

function processEntries(entries) {
  const invalidEntries = [];
  const validEntries = [];
  const entryPattern = /^[A-Z]->[A-Z]$/;

  for (const rawEntry of entries) {
    const entry = String(rawEntry).trim();

    if (!entryPattern.test(entry)) {
      invalidEntries.push(entry);
      continue;
    }

    const [parent, child] = entry.split("->");

    if (parent === child) {
      invalidEntries.push(entry);
      continue;
    }

    validEntries.push({ entry, parent, child });
  }

  const seenPairs = new Set();
  const duplicateEdgeSet = new Set();
  const nonDuplicateEdges = [];

  for (const edge of validEntries) {
    if (seenPairs.has(edge.entry)) {
      duplicateEdgeSet.add(edge.entry);
      continue;
    }

    seenPairs.add(edge.entry);
    nonDuplicateEdges.push(edge);
  }

  const childParentMap = new Map();
  const finalEdges = [];

  for (const edge of nonDuplicateEdges) {
    if (childParentMap.has(edge.child)) {
      continue;
    }

    childParentMap.set(edge.child, edge.parent);
    finalEdges.push(edge);
  }

  const children = new Map();
  const allNodes = new Set();
  const childNodes = new Set();
  const unionParent = new Map();

  for (const { parent, child } of finalEdges) {
    if (!children.has(parent)) {
      children.set(parent, []);
    }

    children.get(parent).push(child);
    allNodes.add(parent);
    allNodes.add(child);
    childNodes.add(child);
    union(unionParent, parent, child);
  }

  for (const node of allNodes) {
    find(unionParent, node);
  }

  const componentMap = new Map();

  for (const node of allNodes) {
    const root = find(unionParent, node);

    if (!componentMap.has(root)) {
      componentMap.set(root, []);
    }

    componentMap.get(root).push(node);
  }

  const components = Array.from(componentMap.values());

  const hierarchies = [];

  for (const component of components) {
    const sortedComponent = [...component].sort();
    const roots = sortedComponent.filter((node) => !childNodes.has(node));
    const root = roots.length > 0 ? roots[0] : sortedComponent[0];
    const state = new Map();
    let hasCycle = false;

    for (const node of sortedComponent) {
      if ((state.get(node) || "white") === "white" && detectCycleFrom(node, children, state)) {
        hasCycle = true;
        break;
      }
    }

    if (hasCycle) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
      continue;
    }

    hierarchies.push({
      root,
      tree: { [root]: buildTree(root, children) },
      depth: getDepth(root, children)
    });
  }

  const trees = hierarchies.filter((hierarchy) => !hierarchy.has_cycle);
  const cycles = hierarchies.filter((hierarchy) => hierarchy.has_cycle);
  let largestTreeRoot = null;

  for (const tree of trees) {
    if (
      largestTreeRoot === null ||
      tree.depth > largestTreeRoot.depth ||
      (tree.depth === largestTreeRoot.depth && tree.root.localeCompare(largestTreeRoot.root) < 0)
    ) {
      largestTreeRoot = tree;
    }
  }

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    college_roll_number: COLLEGE_ROLL_NUMBER,
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: Array.from(duplicateEdgeSet),
    summary: {
      total_trees: trees.length,
      total_cycles: cycles.length,
      largest_tree_root: largestTreeRoot ? largestTreeRoot.root : null
    }
  };
}

app.post("/bfhl", (req, res) => {
  const data = Array.isArray(req.body && req.body.data) ? req.body.data : [];
  res.status(200).json(processEntries(data));
});

app.listen(PORT, () => {
  console.log(`BFHL backend listening on port ${PORT}`);
});
