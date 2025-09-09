import { useState, useEffect } from 'react';

type SquareValue = 'X' | 'O' | null;

function Square({ value, onSquareClick }: { value: SquareValue, onSquareClick: () => void }) {
  return (
    <button
      className="size-24 bg-gray-700 border border-gray-500 text-4xl font-bold text-white flex items-center justify-center rounded-lg"
      onClick={onSquareClick}
    >
      {value}
    </button>
  );
}

function Board({ xIsNext, squares, onPlay, isAITurn }: { xIsNext: boolean, squares: SquareValue[], onPlay: (nextSquares: SquareValue[]) => void, isAITurn: boolean }) {
  function handleClick(i: number) {
    if (calculateWinner(squares) || squares[i] || isAITurn) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);
  const isDraw = !winner && squares.every(square => square !== null);
  let status;
  if (winner) {
    status = 'Winner: ' + winner;
  } else if (isDraw) {
    status = 'Draw';
  } else {
    status = 'Next player: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <div className={`transition-opacity ${isAITurn ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <div className="mb-4 text-2xl font-semibold text-center">{status}</div>
      <div className="grid grid-cols-3 gap-2">
        {squares.map((square, i) => (
          <Square key={i} value={square} onSquareClick={() => handleClick(i)} />
        ))}
      </div>
    </div>
  );
}

function App() {
  const [gameMode, setGameMode] = useState<'pvp' | 'pva' | null>(null);
  const [squares, setSquares] = useState<SquareValue[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [isAITurn, setIsAITurn] = useState(false);

  useEffect(() => {
    if (gameMode === 'pva' && !xIsNext && !calculateWinner(squares) && squares.some(s => s === null)) {
      setIsAITurn(true);
      setTimeout(() => {
        const bestMove = findBestMove(squares);
        if (bestMove !== -1) {
          const nextSquares = squares.slice();
          nextSquares[bestMove] = 'O';
          setSquares(nextSquares);
          setXIsNext(true);
        }
        setIsAITurn(false);
      }, 700);
    }
  }, [xIsNext, squares, gameMode]);

  function handlePlay(nextSquares: SquareValue[]) {
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  }

  function handleReset() {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setIsAITurn(false);
  }

  function handleModeChange() {
    handleReset();
    setGameMode(null);
  }

  const winner = calculateWinner(squares);
  const isDraw = !winner && squares.every(square => square !== null);

  if (!gameMode) {
    return (
      <main className="min-h-screen bg-gray-800 text-white flex flex-col items-center justify-center p-4">
        <h1 className="text-5xl font-bold mb-8">Tic Tac Toe</h1>
        <div className="flex flex-col gap-4">
          <button onClick={() => setGameMode('pva')} className="px-8 py-3 bg-indigo-600 rounded-lg text-xl font-semibold hover:bg-indigo-700 transition-colors">
            Play against AI
          </button>
          <button onClick={() => setGameMode('pvp')} className="px-8 py-3 bg-gray-600 rounded-lg text-xl font-semibold hover:bg-gray-700 transition-colors">
            Play against a Friend
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-800 text-white flex flex-col items-center justify-center p-4">
      <h1 className="text-5xl font-bold mb-8">Tic Tac Toe</h1>
      <div className="p-6 bg-gray-900 rounded-lg shadow-2xl">
        <Board xIsNext={xIsNext} squares={squares} onPlay={handlePlay} isAITurn={isAITurn} />
      </div>
      <div className="h-16 mt-6 flex items-center gap-4">
        <button
          className={`px-6 py-2 bg-indigo-600 rounded-lg text-xl font-semibold hover:bg-indigo-700 transition-colors ${
            (winner || isDraw) ? 'visible' : 'invisible'
          }`}
          onClick={handleReset}
        >
          Play Again
        </button>
        <button
          className="px-6 py-2 bg-gray-600 rounded-lg text-xl font-semibold hover:bg-gray-700 transition-colors"
          onClick={handleModeChange}
        >
          Change Mode
        </button>
      </div>
    </main>
  );
}

function findBestMove(squares: SquareValue[]): number {
  // 1. Check if AI ('O') can win in the next move
  for (let i = 0; i < 9; i++) {
    if (!squares[i]) {
      const tempSquares = squares.slice();
      tempSquares[i] = 'O';
      if (calculateWinner(tempSquares) === 'O') {
        return i;
      }
    }
  }

  // 2. Check if player ('X') can win in the next move, and block them
  for (let i = 0; i < 9; i++) {
    if (!squares[i]) {
      const tempSquares = squares.slice();
      tempSquares[i] = 'X';
      if (calculateWinner(tempSquares) === 'X') {
        return i;
      }
    }
  }

  // 3. Take the center if it's available
  if (!squares[4]) {
    return 4;
  }

  // 4. Take a random available square
  const emptySquares = squares
    .map((val, index) => (val === null ? index : null))
    .filter(val => val !== null) as number[];

  if (emptySquares.length > 0) {
    return emptySquares[Math.floor(Math.random() * emptySquares.length)];
  }

  return -1; // Should not be reached if the game is not over
}

function calculateWinner(squares: SquareValue[]): SquareValue {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

export default App;
