const board = document.getElementById("board");
let selectedPiece = null;

// Отслеживание корректности хода не реализовано

function createBoard() {
    for (let i = 0; i < 8; i++) {
        const row = document.createElement("div");
        row.classList.add("row");
        for (let j = 0; j < 8; j++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.classList.add((i + j) % 2 === 0 ? "white" : "black");
            cell.dataset.i = i;
            cell.dataset.j = j;

            if (i < 3 && (i + j) % 2 !== 0) {
                addPiece(cell, "black", i, j);
            } else if (i > 4 && (i + j) % 2 !== 0) {
                addPiece(cell, "white", i, j);
            }
            row.appendChild(cell);
        }
        board.appendChild(row);
    }
}

function addPiece(cell, color, row, col) {
    const piece = document.createElement("div");
    piece.classList.add("piece", color);
    piece.dataset.color = color;
    piece.dataset.col = col;
    piece.dataset.row = row;
    cell.appendChild(piece);
}

function isValidMove(piece, fromRow, fromCol, toRow, toCol) {
    const color = piece.dataset.color;

    const rowDiff = toRow - fromRow;
    const colDiff = Math.abs(toCol - fromCol);

    if (colDiff !== 1) return false;

    if (color === "white" && rowDiff !== -1 || color === "black" && rowDiff !== 1) return false;

    return true;
}

function isValidAttack(piece, fromRow, fromCol, toRow, toCol) {
    const color = piece.dataset.color;

    const rowDiff = toRow - fromRow;
    const colDiff = toCol - fromCol;

    if (Math.abs(rowDiff) !== 2 || Math.abs(colDiff) !== 2) return false;

    const middleRow = fromRow + rowDiff / 2;
    const middleCol = fromCol + colDiff / 2;

    const middleCell = document.querySelector(
        `.cell[data-i="${middleRow}"][data-j="${middleCol}"]`
    );

    const middlePiece = middleCell.querySelector(".piece");

    if (!middlePiece) return false;
    if (middlePiece.dataset.color === color) return false;

    return middlePiece;
}


board.addEventListener("click", (event) => {
    const piece = event.target.closest(".piece");
    const cell = event.target.closest(".cell");

    if (piece) {
        selectedPiece = piece;
        return;
    }

    if (!cell || !selectedPiece) return;
    if (cell.querySelector(".piece")) return;

    const fromRow = Number(selectedPiece.dataset.row);
    const fromCol = Number(selectedPiece.dataset.col);
    const toRow = Number(cell.dataset.i);
    const toCol = Number(cell.dataset.j);

    if (isValidMove(selectedPiece, fromRow, fromCol, toRow, toCol)) {
        animateMove(selectedPiece, selectedPiece.parentElement, cell, () => {
            selectedPiece.dataset.row = toRow;
            selectedPiece.dataset.col = toCol;
        });
        return;
    }

    const attackedPiece = isValidAttack(selectedPiece, fromRow, fromCol, toRow, toCol);

    if (attackedPiece) {
        removePieceWithAnimation(attackedPiece);

        animateMove(selectedPiece, selectedPiece.parentElement, cell, () => {
            selectedPiece.dataset.row = toRow;
            selectedPiece.dataset.col = toCol;
        });
    }
});

function animateMove(piece, fromCell, toCell, callback) {
    const fromRect = fromCell.getBoundingClientRect();
    const toRect = toCell.getBoundingClientRect();

    const dx = toRect.left - fromRect.left;
    const dy = toRect.top - fromRect.top;

    piece.style.transform = `translate(${dx}px, ${dy}px)`;

    piece.addEventListener(
        "transitionend", // Ждем завершения анимации
        () => {
            piece.style.transform = "none";
            toCell.appendChild(piece);

            callback?.();
        },
        { once: true }
    );
}

function removePieceWithAnimation(piece) {
    piece.classList.add("dead");
    piece.addEventListener(
        "animationend",
        () => {
            piece.remove();
            checkWin();
        },
        { once: true }
    );
}

function checkWin() {
    const whitePieces = document.querySelectorAll(".piece.white");
    const blackPieces = document.querySelectorAll(".piece.black");

    if (whitePieces.length === 0) {
        showWinner("Black");
    }

    if (blackPieces.length === 0) {
        showWinner("White");
    }
}

function showWinner(winner) {
    const message = document.createElement("div");
    message.className = "winner-message";
    message.textContent = `${winner} wins!`;

    document.body.appendChild(message);
}

createBoard();
