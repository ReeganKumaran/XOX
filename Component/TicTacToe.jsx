import { useEffect, useRef, useState } from "react";
import X from "./../src/assets/X.png";
import O from "./../src/assets/O.png";
import {
  EMPTY_SCORE,
  getBoard,
  getNeighbour,
  getOutcome,
  otherPlayer,
  parseScore,
} from "../src/game.js";

const MARKS = { X, O };
const SCORE_KEY = "xox-score";

// Storage throws when it is blocked (e.g. strict privacy settings); the game
// still works then, it just forgets the score on reload.
function loadScore() {
  try {
    return parseScore(localStorage.getItem(SCORE_KEY));
  } catch {
    return EMPTY_SCORE;
  }
}

function saveScore(score) {
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(score));
  } catch {
    // Nothing to do: see loadScore.
  }
}

function getStatus(winner, player) {
  if (winner === "D") return "It's a draw!";
  if (winner) return `${winner} wins!`;
  return `${player}'s turn`;
}

function TicTacToe() {
  const cells = useRef([]);
  const [starter, setStarter] = useState("X");
  const [moves, setMoves] = useState([]);
  const [score, setScore] = useState(loadScore);

  const board = getBoard(moves, starter);
  const { winner, cells: winningCells } = getOutcome(board);
  const player = moves.length % 2 === 0 ? starter : otherPlayer(starter);

  useEffect(() => saveScore(score), [score]);

  const focusCell = (cell) => cells.current[cell]?.focus({ preventScroll: true });

  const handlePlay = (cell) => {
    if (winner || board[cell] !== "") return;
    const nextMoves = [...moves, cell];
    const { winner: result } = getOutcome(getBoard(nextMoves, starter));
    setMoves(nextMoves);
    if (result) {
      setScore((prev) => ({ ...prev, [result]: prev[result] + 1 }));
    }
  };

  const handleKeyDown = (event, cell) => {
    const next = getNeighbour(cell, event.key);
    if (next === null) return;
    event.preventDefault();
    focusCell(next);
  };

  const handleUndo = () => {
    focusCell(moves.at(-1));
    setMoves(moves.slice(0, -1));
  };

  const handleClear = () => {
    // Take turns going first, but only once a round has been played out.
    if (winner) setStarter(otherPlayer(starter));
    setMoves([]);
    focusCell(0);
  };

  const scores = [
    { key: "X", label: "X wins" },
    { key: "D", label: "Draws" },
    { key: "O", label: "O wins" },
  ];

  return (
    <main className="container">
      <h1 className="txt-title">Tic Tac Toe</h1>
      <p className={`status status-${winner ?? player}`} role="status">
        {getStatus(winner, player)}
      </p>

      <dl className="scores">
        {scores.map(({ key, label }) => (
          <div
            key={key}
            className={`score score-${key} ${!winner && key === player ? "is-active" : ""}`}
          >
            <dt>{label}</dt>
            <dd>{score[key]}</dd>
          </div>
        ))}
      </dl>

      <div
        className={`box-container ${winner ? "is-over" : ""}`}
        role="group"
        aria-label="Game board"
      >
        {board.map((mark, cell) => (
          <button
            key={cell}
            ref={(node) => {
              cells.current[cell] = node;
            }}
            type="button"
            className={`box ${winningCells.includes(cell) ? `is-win win-${mark}` : ""}`}
            // aria-disabled instead of disabled, so keyboard focus is not lost.
            aria-disabled={Boolean(winner) || mark !== ""}
            aria-label={`Row ${Math.floor(cell / 3) + 1}, column ${(cell % 3) + 1}, ${
              mark || "empty"
            }`}
            onClick={() => handlePlay(cell)}
            onKeyDown={(event) => handleKeyDown(event, cell)}
          >
            {mark && <img className="mark" src={MARKS[mark]} alt="" draggable="false" />}
            {!mark && !winner && (
              <img className="hint" src={MARKS[player]} alt="" draggable="false" />
            )}
          </button>
        ))}
      </div>

      <div className="actions">
        <button
          type="button"
          onClick={handleClear}
          disabled={moves.length === 0}
          className={`btn ${winner ? "btn-primary" : ""}`}
        >
          {winner ? "Play again" : "Clear"}
        </button>
        <button
          type="button"
          onClick={handleUndo}
          disabled={moves.length === 0 || Boolean(winner)}
          className="btn"
        >
          Undo
        </button>
        <button type="button" onClick={() => setScore(EMPTY_SCORE)} className="btn">
          Reset scores
        </button>
      </div>
    </main>
  );
}

export default TicTacToe;
