const assert = require("node:assert/strict");
const { processHierarchyData } = require("../src/processHierarchy");

function runTests() {
  const input = [
    "A->B",
    "A->C",
    "B->D",
    "C->E",
    "E->F",
    "X->Y",
    "Y->Z",
    "Z->X",
    "P->Q",
    "Q->R",
    "G->H",
    "G->H",
    "G->I",
    "hello",
    "1->2",
    "A->"
  ];

  const result = processHierarchyData(input);

  assert.deepEqual(result.invalid_entries, ["hello", "1->2", "A->"]);
  assert.deepEqual(result.duplicate_edges, ["G->H"]);
  assert.deepEqual(result.summary, {
    total_trees: 3,
    total_cycles: 1,
    largest_tree_root: "A"
  });

  assert.deepEqual(result.hierarchies, [
    {
      root: "A",
      tree: {
        A: {
          B: { D: {} },
          C: { E: { F: {} } }
        }
      },
      depth: 4
    },
    {
      root: "X",
      tree: {},
      has_cycle: true
    },
    {
      root: "P",
      tree: {
        P: { Q: { R: {} } }
      },
      depth: 3
    },
    {
      root: "G",
      tree: {
        G: { H: {}, I: {} }
      },
      depth: 2
    }
  ]);

  const multiParent = processHierarchyData(["A->D", "B->D", "A->B"]);
  assert.deepEqual(multiParent.hierarchies, [
    {
      root: "A",
      tree: {
        A: {
          D: {},
          B: {}
        }
      },
      depth: 2
    }
  ]);
  assert.deepEqual(multiParent.invalid_entries, []);
  assert.deepEqual(multiParent.duplicate_edges, []);

  console.log("All backend hierarchy tests passed.");
}

runTests();

