const moveGenerators = {
    rook:   (x, y, color) => slide(x, y, color, straight),
    bishop: (x, y, color) => slide(x, y, color, diagonal),
    queen:  (x, y, color) => slide(x, y, color, allDirs),
    knight: (x, y, color) => step(x, y, color, jumps),
    king:   (x, y, color) => step(x, y, color, allDirs),
    pawn:   getPawnMoves,
}
const promotions = ["queen", "rook", "bishop", "knight"]

function choosePromotion(color){
    return new Promise(resolve => {
        const overlay = document.createElement("div")
        overlay.className = "promotion"
        for (const type of promotions) {
            const button = document.createElement("button")
            button.append(piecesImage[`${color}-${type}`].cloneNode())
            button.onclick = () => {
                overlay.remove()
                resolve(type)
            }
            overlay.append(button)
        }
        document.body.append(overlay)
    })
}
function resetGame(){
    touched.clear()
    enPassant = null
    initPieces()
    turn = "white"
    gameOver = false
    deselect()
    hideReplayMenu()
    updateCount()
    draw()
}
function isInside(x, y){
    return x >= 0 && x < gridWidth && y >= 0 && y < gridHeight
}

function slide(x, y, color, directions){
    const moves = []
    for (const [dx, dy] of directions) {
        let nx = x + dx, ny = y + dy
        while (isInside(nx, ny) && !getPiece(nx, ny).startsWith(color)) {
            moves.push([nx, ny])
            if (getPiece(nx, ny) !== "null") break // capture -> on arrête de chercher
            nx += dx
            ny += dy
        }
    }
    return moves
}

function toView(v){
    return myColor === "black" ? 7 - v : v
}
function capture(){

}
// cavalier, roi : un seul saut
function step(x, y, color, offsets){
    return offsets
        .map(([dx, dy]) => [x + dx, y + dy])
        .filter(([nx, ny]) => isInside(nx, ny) && !getPiece(nx, ny).startsWith(color))
}


function parseCords(x,y){
    const size = canvas.clientWidth / gridWidth
    return [Math.floor(x / size), Math.floor(y / size)]
}


function select(x, y){
    const name = getPiece(x, y)
    if (!name.startsWith(turn)) return deselect()   // case vide ou pièce adverse
    const [color, type] = name.split("-")
    selectedPiece.name = name
    selectedPiece.cords = [x, y]
    selectedPiece.possibleMoves = getLegalMoves(x, y)
}
function deselect(){
    selectedPiece.name = "null"
    selectedPiece.cords = []
    selectedPiece.possibleMoves = []
}

function getPiece(x,y){
    if(x<0 || y<0 || x>=gridWidth || y>=gridHeight) return "null"
    return pieces[x+y*gridHeight]
}

function getPawnMoves(x, y,  color){
    const moves = []
    const dir = color === "white" ? -1 : 1
    const startRow = (color == "black" && y==1) ||  (color == "white" && y==gridHeight-2)
    if (getPiece(x, y+dir) === "null") {
        moves.push([x, (y+dir)])
        if (startRow && getPiece(x,y+dir*2) === "null") {
            moves.push([x, (y+2*dir)])
        }
    }
    for (const nextX of [x - 1, x + 1]) {
        const target = getPiece(nextX, y + dir)
        const passing = enPassant && enPassant[0] === nextX && enPassant[1] === y + dir
        if (passing || (target !== "null" && !target.startsWith(color))) {
            moves.push([nextX, y + dir])
        }
    }
    return moves
}


function isInCheck(color){
    const king = pieces.indexOf(`${color}-king`)
    const kx = king % gridWidth
    const ky = Math.floor(king / gridWidth)
    return pieces.some((piece, i) => {
        if(piece ==="null" || piece.startsWith(color)) return false;
        const [enemy, type] = piece.split("-")
        const x = i % gridWidth
        const y = Math.floor(i / gridWidth)
        return moveGenerators[type](x,y, enemy).some((move)=>{
            return move[0]==kx && move[1]==ky
        })
    })

}

function getLegalMoves(x, y){
    const from = x + y * gridWidth
    const piece = pieces[from]
    const [color, type] = piece.split("-")

    const moves = moveGenerators[type](x, y, color).filter(([nx, ny]) => {
        const before = [...pieces]
        if (type === "pawn" && nx !== x && getPiece(nx, ny) === "null") {
            pieces[nx + y * gridWidth] = "null"   // en passant
        }
        pieces[nx + ny * gridWidth] = piece
        pieces[from] = "null"
        const safe = !isInCheck(color)
        pieces.splice(0, 64, ...before)
        return safe
    })

    if (type === "king") moves.push(...getCastles(x, y, color))
    return moves
}

function getCastles(x, y, color){
    const row = color === "white" ? 7 : 0
    if (x !== 4 || y !== row || touched.has(4 + row * gridWidth) || isInCheck(color)) return []

    // le roi serait-il attaqué sur la colonne col ?
    const attacked = col => {
        const before = [...pieces]
        pieces[4 + row * gridWidth] = "null"
        pieces[col + row * gridWidth] = `${color}-king`
        const result = isInCheck(color)
        pieces = before
        return result
    }

    const castles = []
    for (const [rookX, empty, path] of [[7, [5, 6], [5, 6]], [0, [1, 2, 3], [3, 2]]]) {
        if (getPiece(rookX, row) !== `${color}-rook` || touched.has(rookX + row * gridWidth)) continue
        if (empty.every(col => getPiece(col, row) === "null") && !path.some(attacked)) {
            castles.push([path[1] === 6 ? 6 : 2, row])
        }
    }
    return castles
}