const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const EMPTY_SCORE = { X: 0, O: 0, D: 0 };

export const otherPlayer = (player) => (player === "X" ? "O" : "X");

// A round is stored as the list of cells played, in order, plus who started.
export function getBoard(moves, starter) {
  const board = Array(9).fill("");
  moves.forEach((cell, turn) => {
    board[cell] = turn % 2 === 0 ? starter : otherPlayer(starter);
  });
  return board;
}

// winner is "X", "O", "D" for a draw, or null while the round is still going.
export function getOutcome(board) {
  // One move can complete two lines at once, so collect every winning cell.
  const wins = WINNING_LINES.filter(
    ([a, b, c]) => board[a] !== "" && board[a] === board[b] && board[b] === board[c]
  );
  if (wins.length > 0) {
    return { winner: board[wins[0][0]], cells: [...new Set(wins.flat())] };
  }
  return { winner: board.every((cell) => cell !== "") ? "D" : null, cells: [] };
}

// Next cell for an arrow key, or null if the key is not an arrow or hits an edge.
export function getNeighbour(cell, key) {
  const row = Math.floor(cell / 3);
  const col = cell % 3;
  if (key === "ArrowUp" && row > 0) return cell - 3;
  if (key === "ArrowDown" && row < 2) return cell + 3;
  if (key === "ArrowLeft" && col > 0) return cell - 1;
  if (key === "ArrowRight" && col < 2) return cell + 1;
  return null;
}

// Saved scores can be missing, corrupted or edited by hand.
export function parseScore(saved) {
  try {
    const score = JSON.parse(saved);
    const isValid = Object.keys(EMPTY_SCORE).every(
      (key) => Number.isSafeInteger(score[key]) && score[key] >= 0
    );
    return isValid ? { X: score.X, O: score.O, D: score.D } : EMPTY_SCORE;
  } catch {
    return EMPTY_SCORE;
  }
}
