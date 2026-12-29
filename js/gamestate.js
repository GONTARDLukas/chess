let gameOver = false
const startCount = { pawn: 8, knight: 2, bishop: 2, rook: 2, queen: 1 }
const values = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }
let touched = new Set()
let enPassant = null
function material(color){
    let piecesLeft =  pieces
    .filter(p => p.startsWith(color))
    let count = piecesLeft.reduce((s,piece)=>s+(values[piece.split("-")[1]]??0),0)
    return count
}
function showCaptures(elementId, color){
    const enemy = color === "white" ? "black" : "white"
    const box = document.getElementById(elementId)
    box.replaceChildren()

    const count = type => pieces.filter(p => p === `${enemy}-${type}`).length
    const promoted = promotions.reduce((s, t) => s + Math.max(0, count(t) - startCount[t]), 0)
    
    for (const [type, start] of Object.entries(startCount)) {
        let lost = start - count(type)
        if (type === "pawn") lost -= promoted
        for (let i = 0; i < lost; i++) box.append(piecesImage[`${enemy}-${type}`].cloneNode())
    }


    const lead = material(color) - material(enemy)
    if (lead > 0) box.append(` +${lead}`)
}

function updateCount(){
    const enemy = myColor === "white" ? "black" : "white"
    showCaptures("playerCaptures", myColor)
    showCaptures("oponentCaptures", enemy)
}
function showText(text, duration){
    const div = document.createElement("div")
    div.textContent = text
    Object.assign(div.style, {
        position: "fixed", inset: 0, display: "grid", placeItems: "center",
        font: "900 64px sans-serif", color: "#e00",
        textShadow: "0 0 20px black", pointerEvents: "none", zIndex: 20
    })
    document.body.appendChild(div)
    div.animate([
        { transform: "scale(4)", opacity: 0 },
        { transform: "scale(1)", opacity: 1, offset: 0.2 },
        { transform: "scale(1.1)", opacity: 1, offset: 0.8 },
        { transform: "scale(1.3)", opacity: 0 }
    ], duration).onfinish = () => div.remove()
}

function checkEffect(color){
    const k = pieces.indexOf(`${color}-king`)
    const rect = canvas.getBoundingClientRect()
    const size = rect.width / gridWidth
    const glow = document.createElement("div")
    Object.assign(glow.style, {
        position: "fixed",
        left: `${rect.left + toView(k % gridWidth) * size}px`,
        top: `${rect.top + toView(Math.floor(k / gridWidth)) * size}px`,
        width: `${size}px`, height: `${size}px`,
        background: "radial-gradient(red, transparent 70%)",
        pointerEvents: "none"
    })
    document.body.appendChild(glow)
    glow.animate(
        [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }],
        { duration: 400, iterations: 3 }
    ).onfinish = () => glow.remove()

    canvas.animate(
        [0, -10, 10, -8, 8, -4, 0].map(x => ({ transform: `translateX(${x}px)` })),
        400
    )
    showText("ÉCHEC !", 1200)
}

function mateEffect(loser){
    pieces.forEach((piece, i) => {
        if (!piece.startsWith(loser)) return
        setTimeout(() => {
            flyPiece(piece, i % gridWidth, Math.floor(i / gridWidth))
            pieces[i] = "null"
            draw()
        }, Math.random() * 600)
    })
    showText("ÉCHEC ET MAT", 3000)
    setTimeout(function(){
        showReplayMenu()
    }, 3100);
}

function hasLegalMoves(color){
    return pieces.some((piece, i) =>
        piece.startsWith(color) &&
        getLegalMoves(i % gridWidth, Math.floor(i / gridWidth)).length > 0
    )
}

function afterMove(delay = 0){
    const color = turn
    const check = isInCheck(color)
    const stuck = !hasLegalMoves(color)
    if (stuck) gameOver = true
    console.log("A afterMove", { solo, color, gameOver })
    if (solo && color === "black" && !gameOver) setTimeout(botTurn, delay + 1300)
    setTimeout(() => {
        if (stuck && check) mateEffect(color)
        else if (stuck) {
        showText("PAT", 2000)
        setTimeout(showReplayMenu, 2100)
        }
        else if (check) checkEffect(color)
    }, delay)
}
function play(move){
    if (move.rematch) {
        if (gameOver) resetGame()
        return
    }
    const { fromX, fromY, x, y, promotion } = move

    if (getPiece(fromX, fromY) === "null") {
        console.warn("coup ignoré, case de départ vide :", fromX, fromY, "->", x, y)
        return
    }

    const piece = getPiece(fromX, fromY)
    const [color, type] = piece.split("-")
    let captured = getPiece(x, y)

    // prise en passant : le pion pris est à côté du départ, pas à l'arrivée
    const isEnPassant = type === "pawn" && x !== fromX && captured === "null"
    if (isEnPassant) {
        const victim = getPiece(x, fromY)
        pieces[x + fromY * gridWidth] = "null"
        flyPiece(victim, x, fromY)
        setTimeout(() => updateCount(), 1200)
    }

    pieces[x + y * gridWidth] = piece
    pieces[fromX + fromY * gridWidth] = "null"
    if (promotions.includes(promotion)) pieces[x + y * gridWidth] = `${color}-${promotion}`

    // roque : le roi avance de 2 cases, la tour passe de l'autre côté
    if (type === "king" && Math.abs(x - fromX) === 2) {
        const rookFrom = (x > fromX ? 7 : 0) + y * gridWidth
        const rookTo = (fromX + x) / 2 + y * gridWidth
        pieces[rookTo] = pieces[rookFrom]
        pieces[rookFrom] = "null"
    }

    touched.add(fromX + fromY * gridWidth)
    touched.add(x + y * gridWidth)
    enPassant = type === "pawn" && Math.abs(y - fromY) === 2 ? [x, (y + fromY) / 2] : null

    turn = turn === "white" ? "black" : "white"
    deselect()
    if (captured !== "null") jumpAttack(fromX, fromY, x, y, captured)
    else animateMove(fromX, fromY, x, y, captured)
}
