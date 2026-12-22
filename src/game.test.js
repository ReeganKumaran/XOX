import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_SCORE, getBoard, getNeighbour, getOutcome, parseScore } from "./game.js";

test("players alternate from whoever starts", () => {
  assert.deepEqual(getBoard([4, 0, 8], "X"), ["O", "", "", "", "X", "", "", "", "X"]);
  assert.deepEqual(getBoard([4, 0], "O"), ["X", "", "", "", "O", "", "", "", ""]);
});

test("detects every row, column and diagonal", () => {
  const lines = ["012", "345", "678", "036", "147", "258", "048", "246"];
  for (const line of lines) {
    const cells = [...line].map(Number);
    const board = Array(9).fill("");
    cells.forEach((cell) => (board[cell] = "O"));
    assert.deepEqual(getOutcome(board), { winner: "O", cells });
  }
});

test("a round in progress has no winner", () => {
  assert.deepEqual(getOutcome(Array(9).fill("")), { winner: null, cells: [] });
  assert.equal(getOutcome(getBoard([0, 1, 2], "X")).winner, null);
});

test("a full board without a line is a draw", () => {
  const board = getBoard([0, 1, 2, 4, 3, 5, 7, 6, 8], "X");
  assert.deepEqual(getOutcome(board), { winner: "D", cells: [] });
});

test("a win on the last free cell is a win, not a draw", () => {
  const board = getBoard([0, 1, 2, 3, 4, 5, 6, 7, 8], "X");
  assert.equal(getOutcome(board).winner, "X");
});

test("a move that completes two lines highlights both", () => {
  const board = getBoard([0, 3, 1, 4, 5, 6, 8, 7, 2], "X");
  const { winner, cells } = getOutcome(board);
  assert.equal(winner, "X");
  assert.deepEqual(cells.sort(), [0, 1, 2, 5, 8]);
});

test("arrow keys stay inside the board", () => {
  assert.equal(getNeighbour(4, "ArrowUp"), 1);
  assert.equal(getNeighbour(4, "ArrowRight"), 5);
  assert.equal(getNeighbour(2, "ArrowRight"), null);
  assert.equal(getNeighbour(6, "ArrowDown"), null);
  assert.equal(getNeighbour(4, "Enter"), null);
});

test("invalid saved scores fall back to zero", () => {
  assert.deepEqual(parseScore('{"X":2,"O":1,"D":3}'), { X: 2, O: 1, D: 3 });
  for (const saved of [null, "", "oops", "null", "[]", '{"X":1}', '{"X":-1,"O":0,"D":0}', '{"X":"1","O":0,"D":0}']) {
    assert.deepEqual(parseScore(saved), EMPTY_SCORE);
  }
});
