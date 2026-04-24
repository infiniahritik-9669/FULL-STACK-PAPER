function normalizeEntry(value) {
  if (typeof value === "string") {
    return value.trim();
  }
  if (value === null || value === undefined) {
    return "";
  }
  return String(value).trim();
}

function addToMapArray(map, key, value) {
  if (!map.has(key)) {
    map.set(key, []);
  }
  map.get(key).push(value);
}

function getLexicographicallySmallest(values) {
  return [...values].sort()[0];
}

function detectCycle(componentNodes, childrenByParent) {
  const allowed = new Set(componentNodes);
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done

  function dfs(node) {
    state.set(node, 1);
    const children = childrenByParent.get(node) || [];

    for (const child of children) {
      if (!allowed.has(child)) {
        continue;
      }

      const childState = state.get(child) || 0;
      if (childState === 1) {
        return true;
      }
      if (childState === 0 && dfs(child)) {
        return true;
      }
    }

    state.set(node, 2);
    return false;
  }

  for (const node of componentNodes) {
    if ((state.get(node) || 0) === 0 && dfs(node)) {
      return true;
    }
  }

  return false;
}

function buildTreeNode(node, childrenByParent) {
  const result = {};
  const children = childrenByParent.get(node) || [];

  for (const child of children) {
    result[child] = buildTreeNode(child, childrenByParent);
  }

  return result;
}

function computeDepth(node, childrenByParent) {
  const children = childrenByParent.get(node) || [];

  if (children.length === 0) {
    return 1;
  }

  let maxChildDepth = 0;
  for (const child of children) {
    maxChildDepth = Math.max(maxChildDepth, computeDepth(child, childrenByParent));
  }
  return 1 + maxChildDepth;
}

function processHierarchyData(data) {
  if (!Array.isArray(data)) {
    throw new Error("Field 'data' must be an array.");
  }

  const invalid_entries = [];
  const duplicate_edges = [];
  const duplicateEdgeSet = new Set();

  const seenEdges = new Set();
  const childToParent = new Map();
  const validEdges = [];

  const nodeOrder = new Map();
  function touchNode(node) {
    if (!nodeOrder.has(node)) {
      nodeOrder.set(node, nodeOrder.size);
    }
  }

  for (const item of data) {
    const entry = normalizeEntry(item);

    if (!/^[A-Z]->[A-Z]$/.test(entry)) {
      invalid_entries.push(entry);
      continue;
    }

    const [parent, child] = entry.split("->");
    if (parent === child) {
      invalid_entries.push(entry);
      continue;
    }

    if (seenEdges.has(entry)) {
      if (!duplicateEdgeSet.has(entry)) {
        duplicateEdgeSet.add(entry);
        duplicate_edges.push(entry);
      }
      continue;
    }
    seenEdges.add(entry);

    // First parent wins. Later edges for the same child are ignored silently.
    if (childToParent.has(child)) {
      continue;
    }

    childToParent.set(child, parent);
    validEdges.push({ parent, child });
    touchNode(parent);
    touchNode(child);
  }

  if (validEdges.length === 0) {
    return {
      hierarchies: [],
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: ""
      }
    };
  }

  const childrenByParent = new Map();
  const undirected = new Map();
  const inDegree = new Map();

  for (const node of nodeOrder.keys()) {
    inDegree.set(node, 0);
    if (!undirected.has(node)) {
      undirected.set(node, new Set());
    }
  }

  for (const { parent, child } of validEdges) {
    addToMapArray(childrenByParent, parent, child);
    inDegree.set(child, (inDegree.get(child) || 0) + 1);

    undirected.get(parent).add(child);
    undirected.get(child).add(parent);
  }

  const nodesByOrder = [...nodeOrder.keys()].sort(
    (a, b) => nodeOrder.get(a) - nodeOrder.get(b)
  );

  const visited = new Set();
  const components = [];

  for (const start of nodesByOrder) {
    if (visited.has(start)) {
      continue;
    }

    const queue = [start];
    visited.add(start);
    const group = [];

    while (queue.length > 0) {
      const current = queue.shift();
      group.push(current);

      const neighbors = [...(undirected.get(current) || [])].sort(
        (a, b) => nodeOrder.get(a) - nodeOrder.get(b)
      );

      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      }
    }

    components.push(group);
  }

  const hierarchies = [];
  let total_trees = 0;
  let total_cycles = 0;
  let largest_tree_root = "";
  let largest_depth = 0;

  for (const componentNodes of components) {
    const roots = componentNodes.filter((node) => (inDegree.get(node) || 0) === 0);
    const root =
      roots.length > 0 ? getLexicographicallySmallest(roots) : getLexicographicallySmallest(componentNodes);

    const hasCycle = detectCycle(componentNodes, childrenByParent);
    if (hasCycle) {
      total_cycles += 1;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
      continue;
    }

    const tree = {
      [root]: buildTreeNode(root, childrenByParent)
    };
    const depth = computeDepth(root, childrenByParent);

    total_trees += 1;
    if (
      depth > largest_depth ||
      (depth === largest_depth && (largest_tree_root === "" || root < largest_tree_root))
    ) {
      largest_depth = depth;
      largest_tree_root = root;
    }

    hierarchies.push({
      root,
      tree,
      depth
    });
  }

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root
    }
  };
}

module.exports = {
  processHierarchyData
};

