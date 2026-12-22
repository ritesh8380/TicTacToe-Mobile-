export type Mark = 'X' | 'O' | null;
export type Score = { X: number; O: number; Draw: number };

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const emptyBoard = (): Mark[] => Array(9).fill(null);

export function getWinner(board: Mark[]) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a] as 'X' | 'O', line: [a, b, c] };
    }
  }
  return null;
}

// Computer (plays O): win > block > center > corner > any
export function cpuMove(board: Mark[]): number {
  const empty = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  const tryFor = (p: 'X' | 'O') => {
    for (const i of empty) {
      const copy = [...board];
      copy[i] = p;
      if (getWinner(copy)) return i;
    }
    return -1;
  };
  let m = tryFor('O');
  if (m >= 0) return m;
  m = tryFor('X');
  if (m >= 0) return m;
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}
