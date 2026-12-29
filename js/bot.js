let solo = false
let botElo = 1000
let engine = null 

function startSolo(){
    solo = true
    myColor = "white"
    window.sendMove = play      // les coups ne passent plus par Firebase
    document.getElementById("player").textContent = "Toi"
    document.getElementById("oponent").textContent = "Bot ("+botElo+")"
    hideUserMenu()
    showChessboard()
    if (ready) draw()
}

// ---------- Stockfish ----------
function toFEN(){
    const letters = { pawn: "p", knight: "n", bishop: "b", rook: "r", queen: "q", king: "k" }
    const rows = []
    for (let y = 0; y < 8; y++) {
        const row = pieces.slice(y * 8, y * 8 + 8).map(p => {
            if (p === "null") return "1"
            const [color, type] = p.split("-")
            return color === "white" ? letters[type].toUpperCase() : letters[type]
        }).join("")
        rows.push(row.replace(/1+/g, empty => empty.length))
    }
    const can = (king, rook, color) =>
        pieces[king] === `${color}-king` && pieces[rook] === `${color}-rook`
        && !touched.has(king) && !touched.has(rook)
    const castles = (can(60, 63, "white") ? "K" : "") + (can(60, 56, "white") ? "Q" : "")
                  + (can(4, 7, "black") ? "k" : "") + (can(4, 0, "black") ? "q" : "")
    const ep = enPassant ? "abcdefgh"[enPassant[0]] + (8 - enPassant[1]) : "-"
    return `${rows.join("/")} ${turn[0]} ${castles || "-"} ${ep} 0 1`
}

function loadEngine(){
    engine = new Worker("js/stockfish-19-lite-single.js")
    engine.onmessage = ({ data }) => {
        const found = String(data).match(/^bestmove ([a-h])([1-8])([a-h])([1-8])([qrbn])?/)
        if (!found || gameOver || turn !== "black") return
        const [, a, b, c, d, promo] = found
        const file = letter => "abcdefgh".indexOf(letter)
        play({
            fromX: file(a), fromY: 8 - b, x: file(c), y: 8 - d,
            promotion: { q: "queen", r: "rook", b: "bishop", n: "knight" }[promo]
        })
    }
    engine.postMessage("uci")
}

// ---------- tour du bot ----------
function botTurn(){
    console.log("B botTurn", { gameOver, turn })

    if (gameOver || turn !== "black") return
    // sous 1320 : à 400, environ 7 coups sur 10 sont au hasard
    if (botElo < 1320 && Math.random() < 1 - botElo / 1320) return randomMove()
    if (!engine) loadEngine()
    engine.postMessage("setoption name UCI_LimitStrength value true")
    engine.postMessage(`setoption name UCI_Elo value ${botElo}`)
    engine.postMessage(`position fen ${toFEN()}`)
    engine.postMessage("go movetime 500")
    console.log("C envoyé", toFEN())
}
function randomMove(){
    const movable = pieces.flatMap((p, i) => {
        if (!p.startsWith("black")) return []
        const fromX = i % 8, fromY = Math.floor(i / 8)
        const targets = getLegalMoves(fromX, fromY)
        return targets.length ? [{ fromX, fromY, targets }] : []
    })

    const pick = list => list[Math.floor(Math.random() * list.length)]
    const { fromX, fromY, targets } = pick(movable)   
    const [x, y] = pick(targets)                      

    const isPawn = pieces[fromX + fromY * 8].endsWith("pawn")
    play({ fromX, fromY, x, y, promotion: isPawn && y === 7 ? pick(['knight', 'bishop', 'rook', 'queen']) : undefined })
}
function pick(list){
    return list[Math.floor(Math.random() * list.length)]
}