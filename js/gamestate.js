let gameOver = false
const startCount = { pawn: 8, knight: 2, bishop: 2, rook: 2, queen: 1 }
const values = { pawn: 1, knight: 3, bishop: 3, rook: 5, queen: 9 }
function material(color){
    let piecesLeft =  pieces
    .filter(p => p.startsWith(color))
    let count = piecesLeft.sum((p)=>values[p.split("-")[1]]??0)
    return count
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
        left: `${rect.left + (k % gridWidth) * size}px`,
        top: `${rect.top + Math.floor(k / gridWidth) * size}px`,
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

    setTimeout(() => {
        if (stuck && check) mateEffect(color)
        else if (stuck) showText("PAT", 2000)
        else if (check) checkEffect(color)
    }, delay)
}

function play({ fromX, fromY, x, y }){
    if (getPiece(fromX, fromY) === "null") {
        console.warn("coup ignoré, case de départ vide :", fromX, fromY, "->", x, y)
        return
    }
    const captured = getPiece(x, y)

    pieces[x + y * gridWidth] = getPiece(fromX, fromY)
    pieces[fromX + fromY * gridWidth] = "null"
    turn = turn === "white" ? "black" : "white"
    deselect()
    if (captured !== "null") jumpAttack(fromX, fromY, x, y, captured)
    else animateMove(fromX, fromY, x, y, captured)
}